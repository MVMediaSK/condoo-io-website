<?php
// condoo.io – Lead-Übergabe an AffiliateSpot nach einer Bestellung über die Checkout-Seiten.
// Ablauf: Das condooOS-Bestellformular meldet nach dem Absenden „crm-form-submitted“ mit der Kontakt-ID an die Seite.
// Die Checkout-Seite schickt {kontakt, formular, einreichung, am_id} hierher (am_id aus dem Partner-Link, kann leer sein).
// Ohne am_id suchen wir im neuen Kontakt nach einem Feld „Partner-Code“ (vom Kunden im Formular eingetragen).
// Dieses Skript prüft die Angaben, holt Name/E-Mail aus condooOS und ruft den AffiliateSpot-Webhook auf.
// Nichts davon liegt im (öffentlichen) Repo – auf dem Server unter <Domain-Ordner>/private/:
//   condoo-api-key.txt          (sk_…, schon vorhanden)
//   affiliatespot-webhook.txt   (die Webhook-URL von AffiliateSpot, eine Zeile)
// Schutz: nur bekannte Formulare, nur frisch angelegte Kontakte (max. 3 Stunden alt), jeder Kontakt nur einmal,
// Anfragen-Limit pro IP. Ergebnis wird ohne personenbezogene Daten protokolliert.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

const API_KONTAKT = 'https://api-eu.condoo.io/api/v1/contacts/';
const MAX_ALTER   = 3 * 3600; // Kontakt muss frisch sein (Schutz gegen nachträgliches „Beanspruchen“ alter Kunden)
const FORMULARE = [
  '01a08cd8-f7b9-7985-932c-092bb42b3f66' => ['plan' => 'Complete',           'preis' => 97],
  '01a221e3-711a-7b87-bd9a-e89ef073962f' => ['plan' => 'Reseller 10',        'preis' => 297],
  '01a221e4-8fa9-7239-9bc1-d16060bd0ed7' => ['plan' => 'Reseller Unlimited', 'preis' => 397],
  '01a221e5-6f83-799c-8e74-3174b997174b' => ['plan' => 'Whitelabel',         'preis' => 497],
];

function antwort($code, $daten) { http_response_code($code); echo json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !preg_match('~^https://(www\.)?condoo\.io$~', $origin) && !preg_match('~^http://(localhost|127\.0\.0\.1):\d+$~', $origin)) antwort(403, ['ok' => false, 'fehler' => 'herkunft']);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, ['ok' => false, 'fehler' => 'methode']);

$roh = file_get_contents('php://input', false, null, 0, 4096);
$d = json_decode((string)$roh, true);
if (!is_array($d)) antwort(400, ['ok' => false, 'fehler' => 'daten']);
$uuid = '~^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$~';
$kontakt = strtolower((string)($d['kontakt'] ?? ''));
$formular = strtolower((string)($d['formular'] ?? ''));
$einreichung = (string)($d['einreichung'] ?? '');
$am_id = (string)($d['am_id'] ?? '');
if (!preg_match($uuid, $kontakt)) antwort(400, ['ok' => false, 'fehler' => 'kontakt']);
if (!isset(FORMULARE[$formular])) antwort(400, ['ok' => false, 'fehler' => 'formular']);
if ($am_id !== '' && !preg_match('~^[A-Za-z0-9_.-]{1,64}$~', $am_id)) antwort(400, ['ok' => false, 'fehler' => 'partner']);
if ($einreichung !== '' && !preg_match('~^[A-Za-z0-9_-]{1,64}$~', $einreichung)) $einreichung = '';

// Anfragen-Limit: 10 pro Stunde und IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$sperre = sys_get_temp_dir() . '/condoo-partnerlead-' . sha1($ip . '|condoo') . '.json';
$zeiten = array_filter((array)json_decode(@file_get_contents($sperre) ?: '[]', true), function ($t) { return $t > time() - 3600; });
if (count($zeiten) >= 10) antwort(429, ['ok' => false, 'fehler' => 'limit']);
$zeiten[] = time();
@file_put_contents($sperre, json_encode(array_values($zeiten)));

// Private Dateien (außerhalb des Web-Ordners)
function privat($name) {
  foreach ([dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__) . '/private/' . $name, dirname(__DIR__, 2) . '/private/' . $name] as $datei) {
    if (is_readable($datei)) return [trim((string)file_get_contents($datei)), dirname($datei)];
  }
  return ['', ''];
}
[$key_roh] = privat('condoo-api-key.txt');
$key = getenv('CONDOO_API_KEY') ?: $key_roh;
$key = preg_match('~\b([st]k_[A-Za-z0-9_-]{8,})~', $key, $m) ? $m[1] : '';
[$hook_roh, $privat_ordner] = privat('affiliatespot-webhook.txt');
$hook = preg_match('~https://[^\s"\'<>]+~', $hook_roh, $m) ? $m[0] : '';
if ($key === '') antwort(503, ['ok' => false, 'fehler' => 'kein-key']);
if ($hook === '') antwort(503, ['ok' => false, 'fehler' => 'kein-webhook']);

// Jeder Kontakt nur einmal
$liste_datei = ($privat_ordner !== '' && is_writable($privat_ordner) ? $privat_ordner : sys_get_temp_dir()) . '/partner-leads-gesendet.txt';
$gesendet = is_readable($liste_datei) ? file($liste_datei, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) : [];
if (in_array(hash('sha256', $kontakt), $gesendet, true)) antwort(200, ['ok' => true, 'status' => 'schon-gemeldet']);

// Kontakt aus condooOS holen
$c = curl_init(API_KONTAKT . $kontakt);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6,
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Accept: application/json']]);
$r = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_HTTP_CODE);
$k = is_string($r) ? json_decode($r, true) : null;
if (is_array($k) && isset($k['data']) && is_array($k['data'])) $k = $k['data'];
if ($code !== 200 || !is_array($k)) antwort(502, ['ok' => false, 'fehler' => 'kontakt-lesen-' . $code]);

$angelegt = strtotime((string)($k['created_at'] ?? $k['createdAt'] ?? ''));
if ($angelegt && $angelegt < time() - MAX_ALTER) antwort(200, ['ok' => true, 'status' => 'bestandskunde']);

// Partner-Code: zuerst aus dem Partner-Link, sonst aus einem Formularfeld, dessen Name „partner“, „affiliate“ oder „empfohlen“ enthält
function code_suchen($daten, $tiefe = 0) {
  if (!is_array($daten) || $tiefe > 4) return '';
  // Liste von Feldern im Stil [{name/key/label: …, value: …}]
  $name = strtolower((string)($daten['key'] ?? $daten['name'] ?? $daten['label'] ?? $daten['slug'] ?? ''));
  if ($name !== '' && preg_match('~partner|affiliate|empfohlen|am_id~', $name) && isset($daten['value']) && is_scalar($daten['value'])) {
    $v = trim((string)$daten['value']);
    if (preg_match('~^[A-Za-z0-9_.-]{1,64}$~', $v)) return $v;
  }
  foreach ($daten as $k => $v) {
    if (is_string($k) && is_scalar($v) && preg_match('~partner|affiliate|empfohlen|am_id~i', $k)) {
      $v = trim((string)$v);
      if (preg_match('~^[A-Za-z0-9_.-]{1,64}$~', $v)) return $v;
    }
    if (is_array($v)) { $t = code_suchen($v, $tiefe + 1); if ($t !== '') return $t; }
  }
  return '';
}
if ($am_id === '') $am_id = code_suchen($k);
if ($am_id === '') antwort(200, ['ok' => true, 'status' => 'kein-partner']);

$f = FORMULARE[$formular];
$name = trim((string)($k['first_name'] ?? '') . ' ' . (string)($k['last_name'] ?? ''));
// Feldnamen laut AffiliateSpot-Lead-Webhook
$lead = [
  'customer_email'   => (string)($k['email'] ?? ''),
  'affiliate_code'   => $am_id,
  'customer_name'    => $name,
  'event_type'       => 'trial_started',          // alle Pläne starten mit 10 Tagen Test
  'external_id'      => $kontakt,                 // condooOS-Kontakt-ID, verhindert Doppelte
  'source'           => 'condoo.io',
  'commission_title' => 'condooOS ' . $f['plan'],
];
if ($lead['customer_name'] === '') unset($lead['customer_name']);
if ($lead['customer_email'] === '') antwort(502, ['ok' => false, 'fehler' => 'keine-email']);

$c = curl_init($hook);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode($lead, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
  CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json']]);
curl_exec($c); $hcode = (int)curl_getinfo($c, CURLINFO_HTTP_CODE);
if ($hcode < 200 || $hcode >= 300) antwort(502, ['ok' => false, 'fehler' => 'webhook-' . $hcode]);

@file_put_contents($liste_datei, hash('sha256', $kontakt) . "\n", FILE_APPEND | LOCK_EX);
antwort(200, ['ok' => true, 'status' => 'gemeldet']);
