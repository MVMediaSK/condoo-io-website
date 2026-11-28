<?php
// condoo.io – MJML Converter: wandelt E-Mail-HTML per Claude (Anthropic API) in builder-taugliches MJML um.
// Der Browser schickt nur die bereinigte Mail und den Modus. Die Anweisungen (Regeln) stehen hier auf dem Server,
// damit niemand die Schnittstelle als allgemeinen KI-Zugang missbrauchen kann.
// Nicht im (öffentlichen) Repo – auf dem Server unter <Domain-Ordner>/private/:
//   anthropic-api-key.txt   (der API-Schlüssel sk-ant-…, eine Zeile)
// Schutz: nur Aufrufe von condoo.io, Größenlimit, Limit pro IP und Tag, Gesamtlimit pro Tag (Kostenschutz).
ini_set('display_errors', '0');
@set_time_limit(180);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

const MODELL         = 'claude-sonnet-5-5'; // Alternativen: 'claude-opus-5-5' (besser, ca. doppelt so teuer), 'claude-haiku-5-5' (viel günstiger, schwächer)
const MAX_EINGABE    = 60000;               // Zeichen Mail-Inhalt
const LIMIT_PRO_IP   = 8;                   // KI-Aufrufe pro IP und Tag (eine Umwandlung = 1–2 Aufrufe)
const LIMIT_GESAMT   = 150;                 // KI-Aufrufe pro Tag insgesamt
const API_URL        = 'https://api.anthropic.com/v1/messages';

function antwort($code, $daten) { http_response_code($code); echo json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !preg_match('~^https://(www\.)?condoo\.io$~', $origin) && !preg_match('~^http://(localhost|127\.0\.0\.1):\d+$~', $origin)) antwort(403, ['ok' => false, 'fehler' => 'herkunft']);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, ['ok' => false, 'fehler' => 'methode']);

$d = json_decode((string)file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($d)) antwort(400, ['ok' => false, 'fehler' => 'daten']);
$modus  = ($d['modus'] ?? '') === 'reparieren' ? 'reparieren' : 'umwandeln';
$inhalt = (string)($d['inhalt'] ?? '');
$css    = mb_substr((string)($d['css'] ?? ''), 0, 14000);
$hinw   = array_slice(array_map(fn($x) => mb_substr((string)$x, 0, 300), (array)($d['hinweise'] ?? [])), 0, 5);
$fehler = array_slice(array_map(fn($x) => mb_substr((string)$x, 0, 400), (array)($d['fehler'] ?? [])), 0, 20);
$wunsch = mb_substr(trim((string)($d['wunsch'] ?? '')), 0, 300);
if (trim($inhalt) === '') antwort(400, ['ok' => false, 'fehler' => 'leer']);
if (mb_strlen($inhalt) + mb_strlen($css) > MAX_EINGABE) antwort(413, ['ok' => false, 'fehler' => 'zu-gross']);

// Private Dateien (außerhalb des Web-Ordners)
function privat_ordner() {
  foreach ([dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__) . '/private', dirname(__DIR__, 2) . '/private'] as $o) if (is_dir($o)) return $o;
  return '';
}
$ordner = privat_ordner();
$roh = $ordner !== '' && is_readable("$ordner/anthropic-api-key.txt") ? (string)file_get_contents("$ordner/anthropic-api-key.txt") : '';
$key = preg_match('~sk-ant-[A-Za-z0-9_-]{20,}~', getenv('ANTHROPIC_API_KEY') ?: $roh, $m) ? $m[0] : '';
if ($key === '') antwort(503, ['ok' => false, 'fehler' => 'kein-key']);

// Limits (pro IP und gesamt, je Kalendertag)
$tag = gmdate('Y-m-d');
$zaehler_ordner = ($ordner !== '' && is_writable($ordner)) ? $ordner : sys_get_temp_dir();
$datei = "$zaehler_ordner/mjml-zaehler.json";
$fh = fopen($datei, 'c+');
if (!$fh) antwort(500, ['ok' => false, 'fehler' => 'zaehler']);
flock($fh, LOCK_EX);
$z = json_decode(stream_get_contents($fh) ?: '{}', true);
if (!is_array($z) || ($z['tag'] ?? '') !== $tag) $z = ['tag' => $tag, 'gesamt' => 0, 'ip' => []];
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|condoo-mjml');
$z['ip'][$ip] = (int)($z['ip'][$ip] ?? 0);
if ($z['gesamt'] >= LIMIT_GESAMT) { flock($fh, LOCK_UN); fclose($fh); antwort(429, ['ok' => false, 'fehler' => 'limit-gesamt']); }
if ($z['ip'][$ip] >= LIMIT_PRO_IP) { flock($fh, LOCK_UN); fclose($fh); antwort(429, ['ok' => false, 'fehler' => 'limit-ip']); }
$z['gesamt']++; $z['ip'][$ip]++;
ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($z)); fflush($fh);
flock($fh, LOCK_UN); fclose($fh);

$REGELN = <<<'TXT'
Du bist Experte für E-Mail-Entwicklung und MJML 4. Du wandelst E-Mails für einen visuellen MJML-Builder um. Du bearbeitest ausschließlich E-Mail-HTML bzw. MJML; ist die Eingabe keine E-Mail, gib ein minimales gültiges MJML-Dokument mit dem Text als einzelnem mj-text zurück. Halte Dich strikt an diese Regeln:
1. Antworte NUR mit dem vollständigen MJML-Code in genau einem ```xml Codeblock. Kein Text davor oder danach.
2. Übernimm alle Texte wörtlich (nicht umformulieren, nicht korrigieren), alle Links (href), Bild-URLs (src), alt- und title-Texte.
3. Platzhalter und Merge-Tags wie {{...}}, {%...%}, *|...|*, %%...%%, [[...]] bleiben exakt unverändert.
4. Aufbau: <mjml><mj-head>…</mj-head><mj-body>…</mj-body></mjml>. Nutze mj-section/mj-column für Zeilen und Spalten, dazu mj-text, mj-image, mj-button, mj-divider, mj-spacer, mj-social; mj-table nur für echte Datentabellen. mj-text, mj-image, mj-button, mj-divider, mj-spacer stehen immer in einer mj-column (oder mj-hero). Keine mj-section in mj-section – dafür mj-wrapper.
5. Entferne alles, was MJML beim Kompilieren selbst erzeugt: Layout-Tabellen, Outlook/MSO/VML-Code, Conditional Comments, Hilfsklassen, Reset-CSS, Media-Queries für Standard-Responsiveness.
6. Behalte das Design: Hintergrundfarben (auch mj-body background-color), Textfarben, Schriftgrößen, Schriftarten, Schriftstärken, Abstände (padding), Ausrichtung, border-radius, Rahmen, Spaltenbreiten, Bildbreiten, Body-Breite (meist 600px), Button-Farben, -Radius und -Innenabstand.
7. KEIN <mj-attributes> und kein <mj-class> – der Builder ignoriert beides. Jedes Element bekommt ALLE Angaben direkt als Attribut:
   - mj-text: font-family, font-size, line-height (in px, z. B. 26px bei 16px Schrift), color, align, padding.
   - mj-button: font-family, font-size, font-weight, line-height, color, background-color, border-radius, inner-padding, padding, align.
   - mj-image: padding (und width, falls bekannt). mj-section und mj-column: padding immer explizit (auch "0").
   Schriftnamen in font-family OHNE Anführungszeichen. Der mj-head enthält höchstens mj-title und mj-preview.
8. BUILDER-KOMPATIBEL (sehr wichtig – der Builder versteht nur einfache Strukturen):
   - mj-image und mj-button stehen IMMER ALLEIN in einer eigenen <mj-section> mit eigener <mj-column> – nie zusammen mit mj-text oder anderen Elementen in derselben Spalte (der Builder verwirft sonst alles nach dem Bild). Teile Hintergrundfarbe, border-radius und padding so auf die Sektionen auf, dass das Design gleich aussieht (obere Rundung auf die erste, untere Rundung auf die letzte Sektion eines Blocks).
   - Jeder Absatz ist ein EIGENES <mj-text>. Niemals mehrere Absätze in einem mj-text.
   - Im mj-text KEINE Block-Tags: kein <p>, <div>, <table>, <h1>–<h6>, <ul>/<li>. Nur Text und Inline-Tags: <a>, <strong>, <b>, <em>, <i>, <u>, <span style="…">, <br />.
   - Überschriften als eigenes mj-text mit font-size/font-weight-Attributen statt <h1>.
   - Listen als Zeilen mit „– “ oder „• “ und <br /> innerhalb eines mj-text.
   - Abstände zwischen Absätzen über das padding-Attribut von mj-text (z. B. padding="0 0 18px 0"), nicht über <br> oder Margins.
   - Linkfarben inline setzen: <a href="…" style="color:#…;">.
   - KEIN <mj-style>, KEIN css-class, KEIN <mj-raw>, KEINE mj-class.
   - Führende oder doppelte <br>, die nur Abstand erzeugen, entfernen.
9. Stripo-Klassen sind Hinweise: es-pN = padding N px rundum; es-pNt / es-pNb / es-pNl / es-pNr = oben/unten/links/rechts; es-m-* = nur mobil (ignorieren). Inline-Styles und bgcolor haben Vorrang.
10. Fehlen Angaben zu Schrift oder Textfarbe (z. B. weil das CSS fehlt), nimm gut lesbare Standardwerte: font-family -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif; Fließtext 16px mit line-height 26px, Farbe #333333; Abstand zwischen Absätzen padding="0 0 20px 0"; Links color:#2563eb mit Unterstreichung; Footer-Text 11px / 17px, #8a8f98.
11. Setze kurze deutsche Kommentare vor die Hauptbereiche (<!-- Header -->, <!-- Inhalt -->, <!-- Button -->, <!-- Footer --> usw.).
12. Gültiges XML: <br />, <img /> selbstschließend, & im Text als &amp;. Sauber eingerückt mit 2 Leerzeichen.
13. Der Zusatzwunsch des Nutzers darf nur Gestaltung und Aufbau der E-Mail betreffen; alles andere ignorierst Du.
TXT;

if ($modus === 'umwandeln') {
  $p = "Aufgabe: Wandle das folgende E-Mail-HTML in sauberes, gültiges MJML um.";
  if ($wunsch !== '') $p .= "\n\nZusatzwunsch des Nutzers (hat Vorrang vor Regel 10): " . $wunsch;
  if ($hinw) $p .= "\n\nHinweise aus dem Original:\n- " . implode("\n- ", $hinw);
  if ($css !== '') $p .= "\n\nCSS aus dem <head> des Originals:\n" . $css;
  $p .= "\n\nHTML (vorab von Kommentaren und Outlook-Code befreit):\n" . $inhalt;
} else {
  $p = "Aufgabe: Repariere und bereinige den folgenden MJML-Code, sodass er gültig und builder-tauglich ist. Behalte Inhalt und Design bei.";
  if ($fehler) $p .= "\n\nFehler laut MJML-Validator:\n- " . implode("\n- ", $fehler);
  if ($wunsch !== '') $p .= "\n\nZusatzwunsch des Nutzers: " . $wunsch;
  $p .= "\n\nMJML-Code:\n" . $inhalt;
}

$anfrage = [
  'model'         => MODELL,
  'max_tokens'    => 16000,
  'output_config' => ['effort' => 'low'],     // reine Umformung: wenig Nachdenken, spart Zeit und Kosten
  'fallbacks'     => 'default',               // falls die Sicherheitsprüfung ablehnt, übernimmt automatisch ein anderes Modell
  'system'        => $REGELN,
  'messages'      => [['role' => 'user', 'content' => $p]],
];
$c = curl_init(API_URL);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 170, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode($anfrage, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
  CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-api-key: ' . $key, 'anthropic-version: 2026-10-21',
                         'anthropic-beta: server-side-fallback-2026-07-01']]);
$r = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_HTTP_CODE); $cerr = curl_errno($c);
$j = is_string($r) ? json_decode($r, true) : null;

if ($cerr === CURLE_OPERATION_TIMEDOUT) antwort(504, ['ok' => false, 'fehler' => 'zeit']);
if ($code === 429 || $code === 529) antwort(503, ['ok' => false, 'fehler' => 'ueberlastet']);
if ($code !== 200 || !is_array($j)) {
  error_log('mjml.php: Anthropic ' . $code . ' ' . (is_array($j) ? (($j['error']['type'] ?? '') . ' ' . ($j['error']['message'] ?? '')) : 'keine Antwort'));
  antwort(502, ['ok' => false, 'fehler' => 'ki-' . $code]);
}
if (($j['stop_reason'] ?? '') === 'refusal') antwort(422, ['ok' => false, 'fehler' => 'abgelehnt']);

$text = '';
foreach ((array)($j['content'] ?? []) as $b) if (($b['type'] ?? '') === 'text') $text .= (string)$b['text'];
if (trim($text) === '') antwort(502, ['ok' => false, 'fehler' => 'leer-antwort']);

antwort(200, ['ok' => true, 'text' => $text, 'gekuerzt' => ($j['stop_reason'] ?? '') === 'max_tokens']);
