# Faktenblatt: Domain mit condooOS verbinden (geprüft 20.12.2026)
Quellen: https://app.condoo.io/help-centre.html?lang=de#/settings/domains (Hilfe-Artikel „Domains“) · https://www.denic.de/domains/de-domains/providerwechsel/ · https://www.rfc-editor.org/rfc/rfc1912
Eigene Links: https://condoo-host.com/ · https://condoo-host.com/cart.php?a=add&domain=register · https://condoo-host.com/cart.php?a=add&domain=transfer · https://condoo-host.com/index.php?rp=/domain/pricing
- Ablauf in condooOS: Konto → Domains. CNAME-Ziel kopieren, Domain eingeben, bei „Zeigt auf“ das Ziel wählen (Website, Funnel, Mitgliedschaft, Kurs, Community, Portal), Haken „Auch www verbinden“, „Verbinden“. Status Ausstehend → Häkchen zum Verifizieren → Aktiv. Status Fehler = Eintrag passt nicht zum CNAME-Ziel.
- CNAME darf nicht neben anderen Einträgen stehen (RFC 1912, 2.4), an der Hauptdomain liegen immer welche. Manche Anbieter lösen das selbst, sonst: www nutzen und Hauptdomain weiterleiten.
- .de-Umzug: AuthInfo verfällt nach 30 Tagen (DENIC).
- Wartezeit nach DNS-Änderung hängt von der TTL ab. Keine festen Stunden versprechen.
- Von Marco (20.12.2026): nahezu jeder gängige Anbieter nutzbar; Empfehlung condoo.Host mit eigener, vollständiger DNS-Verwaltung und direkter Hilfe vom condoo Team; seit knapp 20 Jahren im Bereich Hosting, Domains, E-Mail; Domains im hohen dreistelligen Bereich für Kunden.
- .de kostet 19,00 € pro Jahr, Verlängerung und Umzug gleich (Preisliste 20.12.2026).
