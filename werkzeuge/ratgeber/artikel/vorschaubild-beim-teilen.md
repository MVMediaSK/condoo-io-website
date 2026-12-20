---
titel: Falsches Vorschaubild auf Facebook? So zeigt Dein Link das richtige
seitentitel: Facebook zeigt falsches Vorschaubild: So änderst Du es
beschreibung: Deine Seite ist neu, aber Facebook zeigt das alte Bild oder gar keins? So legst Du ein Vorschaubild fest und aktualisierst es im Sharing Debugger.
kurz: Deine Seite ist nicht kaputt. Facebook merkt sich die Vorschau eines Links und zeigt deshalb oft noch das alte Bild. Lege auf Deiner Website ein Vorschaubild mit 1200 × 630 Pixeln fest. Gib den Link dann im kostenlosen Sharing Debugger von Facebook ein und klick auf „Erneut scrapen“.
datum: 2026-12-20
rang: 6
kategorie: Website & Domains
foto: vorschaubild-blumenladen
fototext: Floristin steht zwischen Blumeneimern in ihrem Laden und schaut fragend auf ihr Handy
fotofokus: 50
motiv: teilen
faktenblatt: vorschaubild-teilen
cta_titel: Deine Seite. Dein Vorschaubild.
cta_text: In condooOS legst Du Titel, Beschreibung und Bild fürs Teilen direkt in den Website-Einstellungen fest. 10 Tage kostenlos testen.
---
Die neue Website ist online. Du kopierst den Link stolz in einen Facebook-Beitrag, und was erscheint? Das alte Logo von vor fünf Jahren. Oder ein graues Feld. Oder gar kein Bild.

Viele denken jetzt, beim Umzug sei etwas schiefgegangen. Meist ist alles in Ordnung. Facebook zeigt nur eine ältere, gespeicherte Fassung. Das änderst Du in wenigen Minuten selbst.

## Warum Facebook das alte Bild zeigt

Wird ein Link zum ersten Mal geteilt, besucht Facebook die Seite und holt sich drei Dinge: Titel, Beschreibung und Bild. Diese Angaben [speichert Facebook zwischen](https://developers.facebook.com/docs/sharing/webmasters/images). Dieser Zwischenspeicher heißt **Cache**.

Stell Dir eine Visitenkarte vor, die Facebook von Deiner Seite gemacht hat. Änderst Du die Seite, liegt bei Facebook trotzdem noch die alte Karte.

Besonders oft passiert das in diesen Fällen:

- Du bist mit Deiner Domain zu einem neuen Anbieter gewechselt. Die Adresse ist gleich geblieben, also kennt Facebook sie schon.
- Du hast den Link geteilt, bevor die Seite fertig war.
- Du hast das Vorschaubild nachträglich ausgetauscht.

Du bist mit dem Umzug noch nicht so weit? Dann hilft Dir zuerst unser Artikel [So kommt Deine Seite unter die eigene Domain](/ratgeber/domain-verbinden/).

## Schritt 1: Das passende Bild vorbereiten

Ohne eigenes Vorschaubild überlässt Du die Auswahl dem Zufall. Ein gutes Bild hat diese Maße:

| Angabe | Empfehlung |
|---|---|
| Größe | 1200 × 630 Pixel |
| Format | Querformat, JPG oder PNG |
| Dateigröße | unter 600 KB |
| Text im Bild | wenige Wörter, groß geschrieben |
| Wichtiges | in die Mitte, nicht an den Rand |

Die 1200 × 630 Pixel empfiehlt Facebook selbst. Ist das Bild kleiner als 600 × 315 Pixel, erscheint nur ein kleines Quadrat. Facebook erlaubt zwar Dateien bis 8 MB. Für [WhatsApp nennt Meta aber 600 KB](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/) als Grenze. Mit einem kleineren Bild passt es für beide.

> Schau Dir das Bild vor dem Hochladen in Daumengröße an. Erkennst Du noch, worum es geht? Dann funktioniert es auch am Handy.

## Schritt 2: Das Bild auf Deiner Website festlegen

In condooOS geht das ohne Technik:

1. Öffne Deine Website im Builder und geh in die **Website-Einstellungen**.
2. Scroll zum Bereich **Suche & Social**.
3. Trag einen SEO-Titel und eine SEO-Beschreibung ein.
4. Klick bei **Bild teilen** auf „Bibliothek“ und wähle Dein Vorschaubild.
5. Klick auf „Website-Einstellungen speichern“ und veröffentliche die Website.

Das Bild erscheint dann, wenn jemand eine Seite dieser Website teilt.

Du nutzt ein anderes System? Such in den Einstellungen nach „Social Media“, „Open Graph“ oder „SEO“. Open Graph heißt die Technik dahinter. Im Code der Seite sieht sie so aus:

```
<meta property="og:title" content="Dein Titel">
<meta property="og:description" content="Deine Beschreibung">
<meta property="og:image" content="https://www.deine-firma.de/vorschau.jpg">
```

## Schritt 3: Facebook die neue Fassung zeigen

[[foto: vorschaubild-werkstatt | Fahrradmechaniker schaut in seiner Werkstatt zufrieden auf den Laptop]]

Dafür gibt es ein kostenloses Werkzeug von Facebook. Es heißt **Sharing Debugger**. Der Name klingt nach Programmierer, aber Du brauchst nur Deinen Link:

1. Öffne den [Sharing Debugger](https://developers.facebook.com/tools/debug/) und melde Dich mit Deinem Facebook-Konto an.
2. Füge die vollständige Adresse Deiner Seite ein und klick auf **Fehlerbehebung**.
3. Schau bei „Letztes Scraping“ nach. Dort steht, wann Facebook Deine Seite zuletzt besucht hat.
4. Klick auf **Erneut scrapen**. Facebook liest die Seite jetzt neu ein.
5. Prüfe die „Link-Vorschau“ darunter. Stimmt das Bild, kannst Du den Link teilen.

[[mockup]]

Wurde der Link noch nie geteilt, heißt der Knopf „Neue Informationen abrufen“. Klick auch dann darauf. So kennt Facebook Dein Bild schon vor dem ersten Beitrag.

**Keine Angst vor roten Warnhinweisen.** Oft steht dort, dass `fb:app_id` fehlt. Den Hinweis bekommt auch unsere eigene Startseite, und die Vorschau funktioniert trotzdem. Entscheidend ist, was Du in der Link-Vorschau siehst.

Der Debugger prüft immer nur die eine Adresse, die Du eingibst. Teilst Du mehrere Seiten, wiederhole es für jede.

## Das alte Bild bleibt hartnäckig?

Dann geh diese Liste durch:

- **Gleicher Dateiname.** Facebook merkt sich Bilder anhand ihrer Adresse. Lade das neue Bild deshalb unter einem neuen Namen hoch, zum Beispiel `vorschau-2.jpg` statt `vorschau.jpg`.
- **Nicht veröffentlicht.** Hast Du die Änderung nur gespeichert? Facebook sieht nur, was wirklich online ist.
- **Falsche Adresse.** Prüfe genau die Adresse, die Du teilst, mit oder ohne www.
- **Seite nicht öffentlich.** Liegt ein Passwort oder eine Baustellen-Seite davor, kommt auch Facebook nicht hinein.

Lösch das alte Bild nicht sofort. Ältere Beiträge greifen noch darauf zu und zeigen sonst [nur ein weißes Feld](https://developers.facebook.com/docs/sharing/webmasters/faq).

## Manchmal spinnt der Debugger selbst

Auch das kommt vor, und es liegt dann nicht an Dir. Der Debugger zeigt einen Fehler, lädt ewig oder bleibt trotz Klick beim alten Bild. So gehst Du damit um:

1. **Klick ein zweites Mal auf „Erneut scrapen“.** Facebook lädt Bilder zeitversetzt. Beim ersten Versuch fehlt das Bild deshalb manchmal noch.
2. **Lade die Debugger-Seite neu** oder öffne sie in einem anderen Browser. Melde Dich dort wieder an.
3. **Mach eine Pause.** Probier es nach einer Stunde oder am nächsten Tag noch einmal, statt zwanzigmal hintereinander zu klicken.
4. **Mach die Gegenprobe.** Gib eine andere Seite ein, deren Vorschau sonst funktioniert. Klappt es dort auch nicht, liegt es am Debugger und nicht an Deiner Website.

Ändere in dieser Zeit nichts an Deiner Website, nur weil der Debugger meckert. Sonst suchst Du am Ende einen Fehler, den es nie gab.

## Und Beiträge, die schon online sind?

Neue Beiträge zeigen das neue Bild, alte nicht von selbst. Laut Facebook geht es so: Öffne den Beitrag, klick oben rechts auf die drei Punkte und wähle „Geteilten Anhang aktualisieren“. Findest Du den Punkt nicht, teile den Link einfach neu.

## LinkedIn und WhatsApp

**LinkedIn** hat ein eigenes Werkzeug, den [Post Inspector](https://www.linkedin.com/post-inspector/). Link eingeben, prüfen, fertig. Das neue Bild gilt auch hier [nur für neue Beiträge](https://www.linkedin.com/help/linkedin/answer/a6233775).

**WhatsApp:** Ein vergleichbares Werkzeug haben wir nicht gefunden. Schick Dir den Link selbst und schau, was erscheint. Kommt noch die alte Vorschau, kannst Du zum Testen `?neu=1` an die Adresse hängen. Für WhatsApp ist das ein neuer Link, Deine Seite bleibt normalerweise dieselbe.

## Checkliste vor dem ersten Beitrag

- Vorschaubild mit 1200 × 630 Pixeln erstellt
- Bild, Titel und Beschreibung auf der Website eingetragen
- Website veröffentlicht
- Link im Sharing Debugger neu eingelesen
- Vorschau am Handy geprüft

Noch ein Tipp: Viele Facebook-Seiten dürfen nur eine begrenzte Zahl an Links pro Monat posten. Wie Du damit umgehst, steht im Artikel zum [Facebook-Link-Limit](/ratgeber/facebook-link-limit/).

## Häufige Fragen

### Kostet der Sharing Debugger etwas?

Nein. Du brauchst nur ein Facebook-Konto, um Dich anzumelden.

### Ist meine Website kaputt, wenn das alte Bild erscheint?

In den meisten Fällen nicht. Öffne Deine Seite direkt im Browser. Siehst Du dort alles richtig, hat Facebook nur noch die alte Fassung gespeichert.

### Wie lange merkt sich Facebook das alte Bild?

Eine feste Zeit nennt Facebook in seiner Anleitung nicht. Deshalb lohnt es sich, den Link selbst neu einlesen zu lassen, statt zu warten.

### Funktioniert das auch bei Instagram?

In normalen Instagram-Beiträgen gibt es keine Link-Vorschau. Dort lädst Du Dein Bild direkt hoch und verweist auf den Link in Deinem Profil.

## Quellen

- [Meta: Bilder in geteilten Links](https://developers.facebook.com/docs/sharing/webmasters/images), abgerufen am 20. Dezember 2026
- [Meta: FAQ zum Teilen von Links](https://developers.facebook.com/docs/sharing/webmasters/faq), abgerufen am 20. Dezember 2026
- [Meta: Link-Vorschau in WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/) (englisch), abgerufen am 20. Dezember 2026
- [LinkedIn: Post Inspector](https://www.linkedin.com/help/linkedin/answer/a6233775), abgerufen am 20. Dezember 2026
