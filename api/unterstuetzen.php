<?php
// condoo.io – Unterstützer-Formular (condoo.Paws) → condooOS-CRM (API)
// Legt den Kontakt an, hängt die Angaben als Notiz an und setzt zuletzt die Tags
//   „condoo.Paws Unterstützer“ und „condoo.Paws monatlich“ bzw. „condoo.Paws einmalig“ (für Automationen).
// Der API-Schlüssel steht NICHT im (öffentlichen) Repo, sondern auf dem Server:
//   Datei  <Domain-Ordner>/private/condoo-api-key.txt  oder Umgebungsvariable CONDOO_API_KEY.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

define('API', (getenv('CONDOO_API_BASIS') ?: 'https://api-eu.condoo.io') . '/api/v1/contacts/'); // Umgebungsvariable nur für lokale Tests
const TAG_ALLE = 'condoo.Paws Unterstützer';
const ARTEN = ['monatlich' => 'condoo.Paws monatlich', 'einmalig' => 'condoo.Paws einmalig'];

function antwort($code, $daten) { http_response_code($code); echo json_encode($daten, JSON_UNESCAPED_UNICODE); exit; }
function api($methode, $pfad, $key, $daten = null) {
  $c = curl_init(API . $pfad);
  $opt = [CURLOPT_CUSTOMREQUEST => $methode, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6,
          CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Content-Type: application/json', 'Accept: application/json']];
  if ($daten !== null) $opt[CURLOPT_POSTFIELDS] = json_encode($daten, JSON_UNESCAPED_UNICODE);
  curl_setopt_array($c, $opt);
  $roh = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_HTTP_CODE);
  return [$code >= 200 && $code < 300, json_decode((string)$roh, true), $code];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, ['ok' => false, 'fehler' => 'methode']);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !preg_match('~^https://(www\.)?condoo\.io$~', $origin) && !preg_match('~^http://(localhost|127\.0\.0\.1):\d+$~', $origin)) antwort(403, ['ok' => false, 'fehler' => 'herkunft']);

$d = json_decode(file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($d)) antwort(400, ['ok' => false, 'fehler' => 'daten']);

// Spam-Schutz: verstecktes Feld ausgefüllt oder zu schnell abgeschickt → still verwerfen
if (!empty($d['website']) || (int)($d['dauer'] ?? 0) < 3000) antwort(200, ['ok' => true]);

$feld = function ($k, $max) use ($d) {
  return mb_substr(isset($d[$k]) && is_string($d[$k]) ? trim(strip_tags($d[$k])) : '', 0, $max);
};
$vorname = $feld('vorname', 80); $nachname = $feld('nachname', 80); $email = $feld('email', 160);
$telefon = $feld('telefon', 40); $nachricht = $feld('nachricht', 2000); $art = $feld('art', 20);
if ($vorname === '' || $nachname === '' || !isset(ARTEN[$art]) || !filter_var($email, FILTER_VALIDATE_EMAIL)) antwort(422, ['ok' => false, 'fehler' => 'pflichtfelder']);

// Höchstens 5 Einträge pro Stunde und Absender-IP
$sperre = sys_get_temp_dir() . '/condoo-paws-' . sha1(($_SERVER['REMOTE_ADDR'] ?? '') . '|condoo') . '.json';
$zeiten = array_filter((array)json_decode(@file_get_contents($sperre) ?: '[]', true), function ($t) { return $t > time() - 3600; });
if (count($zeiten) >= 5) antwort(429, ['ok' => false, 'fehler' => 'zu-viele']);

$key = getenv('CONDOO_API_KEY') ?: '';
if ($key === '') {
  foreach ([dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__) . '/private/condoo-api-key.txt', dirname(__DIR__, 2) . '/private/condoo-api-key.txt'] as $datei) {
    if (is_readable($datei)) { $key = (string)file_get_contents($datei); break; }
  }
}
$key = preg_match('~\b([st]k_[A-Za-z0-9_-]{8,})~', $key, $m) ? $m[1] : '';
if ($key === '') antwort(503, ['ok' => false, 'fehler' => 'nicht-eingerichtet']);

// 1. Kontakt
$kontakt = array_filter(['first_name' => $vorname, 'last_name' => $nachname, 'email' => $email, 'phone' => $telefon,
                         'source' => 'condoo.io – condoo.Paws unterstützen'], 'strlen');
[$ok, $j, $code] = api('POST', '', $key, $kontakt);
$id = (string)($j['id'] ?? ($j['data']['id'] ?? ''));
if (!$ok || $id === '') { error_log('condoo unterstuetzen.php: Kontakt ' . $code); antwort(502, ['ok' => false, 'fehler' => 'crm']); }

// 2. Notiz mit allen Angaben (muss klappen, sonst fehlt die Auswahl)
$notiz = "condoo.Paws unterstützen (condoo.io)\nUnterstützung: " . $art . "\nTelefon: " . ($telefon ?: '–') . "\nNachricht: " . ($nachricht ?: '–');
$pfad = rawurlencode($id) . '/notes';
[$ok, , $code] = api('POST', $pfad, $key, ['content' => $notiz]);
if (!$ok) [$ok, , $code] = api('POST', $pfad, $key, ['content' => $notiz]);
if (!$ok) { error_log('condoo unterstuetzen.php: Notiz ' . $code); antwort(502, ['ok' => false, 'fehler' => 'notiz']); }

// 3. Tags zuletzt: fehlende einmalig anlegen, dann per Name zuweisen (löst „Tag hinzugefügt“ in condooOS aus)
$tags = [TAG_ALLE, ARTEN[$art]];
[$ok, $liste] = api('GET', 'tags/?limit=200', $key);
if ($ok) {
  if (isset($liste['data']) && is_array($liste['data'])) $liste = $liste['data'];
  $da = [];
  foreach ((array)$liste as $t) if (is_array($t) && isset($t['name'])) $da[] = mb_strtolower(trim($t['name']));
  foreach ($tags as $t) if (!in_array(mb_strtolower($t), $da, true)) api('POST', 'tags/', $key, ['name' => $t, 'color' => '#C2335F']);
}
[$tag_ok, , $code] = api('POST', 'bulk-add-tags', $key, ['contact_ids' => [$id], 'tags' => $tags]);
if (!$tag_ok) error_log('condoo unterstuetzen.php: Tags ' . $code);

$zeiten[] = time();
@file_put_contents($sperre, json_encode(array_values($zeiten)));
antwort(200, ['ok' => true, 'tags' => $tag_ok]);
