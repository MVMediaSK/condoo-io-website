# Faktenblatt: Vorschaubild beim Teilen und Sharing Debugger (geprüft 20.12.2026)
Quellen: https://developers.facebook.com/docs/sharing/webmasters/images · https://developers.facebook.com/docs/sharing/webmasters/faq · https://developers.facebook.com/tools/debug/ · https://www.linkedin.com/help/linkedin/answer/a6233775 · https://www.linkedin.com/help/linkedin/answer/a521928 · https://www.linkedin.com/post-inspector/ · https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/
- Facebook speichert die Metadaten beim ersten Teilen im Cache. Alle Bilder werden nach ihrer Bildadresse gespeichert: neues Bild = neue Adresse, sonst wird es nicht aktualisiert. Alte Bilder nicht löschen, sonst zeigen alte Beiträge ein weißes Feld.
- Facebook: mindestens 200 × 200, empfohlen mindestens 1200 × 630, Verhältnis 1,91:1, höchstens 8 MB. Unter 600 × 315 nur kleines Quadrat.
- Sharing Debugger: Anmeldung bei Facebook nötig. Knöpfe (deutsch, selbst gesehen): „Fehlerbehebung“, bei nie geteilten Adressen „Neue Informationen abrufen“, sonst „Erneut scrapen“. „Letztes Scraping“ zeigt Datum, „Link-Vorschau“ das Ergebnis. Warnhinweis fb:app_id erscheint auch bei condoo.io, Vorschau funktioniert trotzdem.
- Änderungen gelten für neue Beiträge. Alte: drei Punkte am Beitrag → „Geteilten Anhang aktualisieren“.
- LinkedIn: Post Inspector, nur für neue Beiträge. Bild 1200 × 627, höchstens 5 MB.
- WhatsApp (Business-Doku): Bild unter 600 KB, mindestens 300 px breit. Zum Cache keine Angabe.
- Wie lange Facebook, LinkedIn oder WhatsApp speichern: nicht angegeben. Keine Zeiten versprechen.
- condooOS (Screenshot von Marco): Website im Builder öffnen → Website-Einstellungen → „Suche & Social“: SEO-Titel (60 Zeichen), SEO-Beschreibung (155), „Bild teilen“ (Adresse oder Bibliothek; „Wird angezeigt, wenn eine Seite dieser Website in sozialen Medien geteilt wird“), Favicon → „Website-Einstellungen speichern“.
- Von Marco (20.12.2026): Der Debugger spinnt manchmal selbst, Leser darauf vorbereiten. Meta: Bilder werden asynchron geladen, beim ersten Mal kann das Bild fehlen.
