# Auftrag: Ratgeber-Artikel veröffentlichen (Dienstag und Freitag)

Du schreibst genau EINEN Artikel für condoo.io/ratgeber/ und veröffentlichst ihn. Ein Push auf `main` stellt ihn live.
Marco hat die Themen im Themenplan freigegeben. Ändere nichts anderes an der Website.

## 1. Vorbereiten
- `git pull --rebase origin main`
- Heutiges Datum (Europe/Berlin) holen. Gibt es in `werkzeuge/ratgeber/artikel/` schon einen Artikel mit heutigem Datum: aufhören.
- In `werkzeuge/ratgeber/themenplan.md` unter „Als Nächstes“ das erste offene Thema nehmen. Zeilen mit FREIGABE oder IDEE überspringen. Gibt es keins: aufhören und das melden.

## 2. Lesen
- `werkzeuge/ratgeber/fakten/_allgemein.md` und das Faktenblatt des Themas. Das sind Deine einzigen Tatsachen. Nichts dazuerfinden, keine neuen Quellen.
- Zwei vorhandene Artikel als Vorbild für Ton und Aufbau: `angebot-keine-antwort.md` und `facebook-link-limit.md`.

## 3. Schreiben
Datei `werkzeuge/ratgeber/artikel/<slug>.md` mit demselben Kopf wie die Vorbilder:
titel, seitentitel (max. 62 Zeichen), beschreibung (100–160 Zeichen), kurz (2–4 Sätze, beantwortet die Frage sofort), datum (heute), kategorie, motiv, faktenblatt, wahlweise cta_titel, cta_text, rechtshinweis: ja.
- 900 bis 1.400 Wörter, Deutsch, Leser mit großgeschriebenem „Du“. Kurze Sätze, einfache Wörter, Fachbegriffe sofort erklären.
- Einstieg mit einer Alltagsszene, kein „In der heutigen Zeit“. Jede Überschrift sagt etwas Konkretes.
- Mindestens zwei Dinge zum sofortigen Verwenden: Vorlage (```-Block), Tabelle, Checkliste oder Rechenbeispiel.
- Markennamen ohne Punkt: condooHost, condooPage, condooVibe, condooStudio, condooPrompts, condooPaws. Internetadressen (condoo.io) bleiben mit Punkt.
- Ehrlich bleiben: auch sagen, wann es ohne Software geht oder wo KI nicht taugt. condooOS höchstens zweimal im Text.
- Beispiele als Beispiele erkennbar machen. Keine erfundenen Kunden, Zitate oder Statistiken.
- 1–3 interne Links aus der erlaubten Liste, möglichst zu einem passenden Artikel.
- Am Ende „## Häufige Fragen“ mit 3–4 Fragen als ###. „## Quellen“ nur, wenn das Faktenblatt Links enthält.
- Danach noch einmal lesen und alles streichen, was nach Werbung, Füllsatz oder KI klingt.

## 3b. Zwei Fotos und das Mockup
Jeder Artikel hat höchstens zwei Fotos und genau ein Mockup (das gezeichnete Motiv).
- Fotos mit dem Connector **PromptEdit** erstellen (`generate_asset`, Modell `gemini-3-pro-image`, `aspect_ratio` 3:2, `image_size` 2K, `projects` ["condoo.io Ratgeber"]), dann `get_generation`, bis der Status „published“ ist. Nur zwei Bilder, bei einem klaren Fehler höchstens ein neuer Versuch.
- Motiv: echte Alltagsszene aus dem Thema. Foto 1 zeigt das Problem oder den Moment, Foto 2 die Lösung oder ein Detail. Menschen europäisch, verschiedene Altersgruppen und Berufe, nicht in die Kamera schauend. Keine lächelnden Büro-Gruppen, keine Kinder, keine bekannten Personen. Andere Berufe und Orte als in den letzten vier Artikeln.
- Stil an jeden Prompt anhängen: „Documentary editorial photograph, 35mm lens, available light, honest skin texture, candid framing, deep blue and petrol tones. No text, no letters, no logos, no readable screens, no watermark.“
- Einbauen: `python3 werkzeuge/ratgeber_bild.py <asset_url> <name>` (einmal je Foto; vorher `pip install pillow`). Das Ergebnis ansehen: Hände, Gesichter, Schrift. Kleine Logos auf Geräten sind egal (Marco). Fehlerhafte Bilder nicht verwenden.
- Im Kopf: `foto: <name>` und `fototext: <deutsche Bildbeschreibung>`. Dazu `fotofokus: <0–100>`: wo im Foto die Hauptperson steht (0 = ganz links, 50 = Mitte, 100 = ganz rechts).
- Das Bild fürs Teilen (Überschrift, Logo, Foto) macht `werkzeuge/ratgeber_teilen.py` von selbst. Nach dem Bauen `assets/ratgeber/teilen/<slug>.jpg` ansehen: Ist die Person im Ausschnitt gut zu sehen? Sonst `fotofokus` ändern und neu bauen.
- Im Text je eine eigene Zeile mit Leerzeilen davor und danach: `[[mockup]]` an der Stelle, die das Motiv erklärt (erste Hälfte), und `[[foto: <name2> | <deutsche Bildbeschreibung>]]` im letzten Drittel.
- Klappen die Fotos nicht: `foto`, `fototext`, `[[mockup]]` und die Foto-Zeile weglassen. Dann wird das Motiv zum Titelbild und der Artikel erscheint trotzdem. Im Bericht erwähnen.

## 4. Prüfen und bauen
```
python3 werkzeuge/ratgeber_bauen.py --pruefen
```
Fehler im Artikel beheben. Nie die Prüfregeln, das Faktenblatt oder `freigabe:` ändern. Geht es nach drei Versuchen nicht: nichts veröffentlichen, Grund melden.
Dann im Themenplan die Zeile auf `[x]` setzen und das Datum anhängen, danach:
```
python3 werkzeuge/ratgeber_bauen.py && python3 werkzeuge/ratgeber_teilen.py && python3 werkzeuge/teile_sync.py && python3 werkzeuge/version.py && python3 werkzeuge/seo.py
```
`git status` ansehen: Erwartet sind der Artikel, der Themenplan, `assets/ratgeber/`, `ratgeber/`, `sitemap.xml`, `llms.txt`. Ist etwas anderes inhaltlich geändert: nicht pushen, melden.

## 5. Veröffentlichen
- Commit „Ratgeber: <Titel>“, dann `git pull --rebase origin main` und `git push origin HEAD:main`. Kein Force-Push, kein anderer Branch.
- Bei einem Konflikt in `sitemap.xml` oder `llms.txt`: Fassung von main nehmen und die Werkzeuge aus Schritt 4 noch einmal laufen lassen.

## 6. Melden
Kurz auf Deutsch: Titel, Adresse, wie viele freigegebene Themen noch übrig sind. Bei weniger als drei: deutlich darauf hinweisen.
