#!/usr/bin/env python3
"""Vorschaubilder fürs Teilen (Facebook, LinkedIn, WhatsApp …) für alle normalen Seiten: assets/og/<seite>.jpg, 1200×630.
Die Überschrift kommt automatisch aus der <h1> der Seite, Gestaltung wie bei den Ratgeber-Artikeln (ratgeber_teilen.py).
Neue Seite? Unten in SEITEN eintragen: 'ordner': ('Zeile über der Überschrift', 'Foto in assets/ oder None', Bildstelle 0–100).
Aufruf:  python3 werkzeuge/seiten_teilen.py   (baut nur neue oder geänderte), danach  python3 werkzeuge/seo.py
Die Startseite nutzt das Standardbild assets/og/condooos-share.jpg. Braucht Pillow."""
import html, re, sys
from PIL import Image
from ratgeber_teilen import ROOT, baue, kennung


def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

SEITEN = {
    'affiliate-programm': ('Affiliate-Programm', 'affiliate/empfehlen.webp', 45),
    'builderall-alternative': ('Vergleich mit Quellen', 'vergleich/builderall-hero.webp', 74),
    'changelog': ('Neues in condooOS', 'funktionen/teams.webp', 66),
    'clickfunnels-alternative': ('Vergleich mit Quellen', 'vergleich/clickfunnels-hero.webp', 72),
    'community': ('Community Calls', 'community/hero.webp', 72),
    'condoo-paws': ('condoo.Paws', 'paws/paws-hero.jpg', 62),
    'dsgvo': ('DSGVO & Datenschutz', 'dsgvo/frankfurt.webp', 68),
    'features': ('Funktionen', 'funktionen/online.webp', 62),
    'fuer-wen': ('Für wen?', 'fuer-wen/szene-agenturen.webp', 62),
    'gebuehren': ('Gebühren', 'funktionen/mehr.webp', 80),
    'gohighlevel-alternative': ('Vergleich mit Quellen', 'gohighlevel/hero.webp', 62),
    'integrationen': ('Integrationen', 'og/quelle-integrationen.webp', 50),
    'ki-agenten': ('KI-Agenten', 'kiw/ki-agenten-hero.webp', 64),
    'ki-website-builder': ('KI-Website-Builder', 'kiw/prompt.webp', 48),
    'kontakt': ('Kontakt', 'kontakt/hero.webp', 50),
    'preise': ('Preise', 'fuer-wen/portrait-agenturen.webp', 50),
    'ratgeber': ('condooOS', 'ratgeber/anfrage-praxis-morgen.webp', 50),
    'reseller': ('Reseller', 'reseller/hero.webp', 74),
    'simvoly-alternative': ('Vergleich mit Quellen', 'vergleich/simvoly-hero.webp', 64),
    'systeme-io-alternative': ('Vergleich mit Quellen', 'vergleich/systeme-io-hero.webp', 68),
    'tools': ('Kostenlose Tools', 'kiw/klon.webp', 36),
    'tools/cookie-check': ('Cookie Check · kostenlos', 'dsgvo/rechenzentrum.webp', 50),
    'tools/dns-check': ('DNS Check · kostenlos', 'ratgeber/domain-ladenschild.webp', 50),
    'tools/mjml-converter': ('MJML Converter · kostenlos', 'community/tool-call.webp', 55),
    'tools/share-debugger': ('Share Debugger · kostenlos', 'ratgeber/vorschaubild-werkstatt.webp', 50),
    'warum': ('Warum condooOS?', 'warum/hero.webp', 68),
    'whitelabel': ('Whitelabel', 'whitelabel/marke.webp', 55),
    # Bestellung und Termin
    'checkout-complete': ('10 Tage kostenlos testen', 'fuer-wen/portrait-coaches.webp', 50),
    'checkout-reseller-10': ('10 Tage kostenlos testen', 'reseller/agentur.webp', 45),
    'checkout-reseller-unlimited': ('10 Tage kostenlos testen', 'warum/community.webp', 60),
    'checkout-whitelabel': ('10 Tage kostenlos testen', 'whitelabel/hero.webp', 66),
    'onboarding-call': ('Mit Marco persönlich', 'onboarding/onboarding-hero.webp', 78),
    # Rechtliches: ohne Foto
    'affiliate-agb': ('Rechtliches', None, 0), 'agb-reseller': ('Rechtliches', None, 0), 'avv': ('Auftragsverarbeitung (AVV)', None, 0),
    'datenschutz': ('Rechtliches', None, 0), 'impressum': ('Rechtliches', None, 0), 'nutzungsbedingungen': ('Rechtliches', None, 0),
}
TITEL = {  # nur wo die <h1> für das Bild zu lang ist oder allein zu wenig sagt
    'ratgeber': 'Der Ratgeber für Dein Business.', 'community': 'Zweimal die Woche live.', 'dsgvo': 'Deine CRM-Daten. In Deutschland.',
    'builderall-alternative': 'Builderall oder condooOS?', 'clickfunnels-alternative': 'ClickFunnels oder condooOS?',
    'gohighlevel-alternative': 'GoHighLevel oder condooOS?', 'simvoly-alternative': 'Simvoly oder condooOS?', 'systeme-io-alternative': 'systeme.io oder condooOS?',
}


def main():
    for seite, (zeile, foto, fokus) in SEITEN.items():
        h1 = re.search(r'<h1[^>]*>(.*?)</h1>', (ROOT / seite / 'index.html').read_text(encoding='utf-8'), re.S)
        a = {'titel': TITEL.get(seite) or text(h1.group(1)), 'kategorie': zeile, 'foto': foto, 'fotofokus': fokus}
        ziel = ROOT / f'assets/og/{seite}.jpg'
        if '--alle' not in sys.argv and ziel.exists() and Image.open(ziel).info.get('comment', b'') == kennung(a).encode(): continue
        ziel.parent.mkdir(parents=True, exist_ok=True)
        baue(a, ziel); print('Vorschaubild:', seite, ziel.stat().st_size // 1024, 'KB')
    fehlt = [p.parent.relative_to(ROOT).as_posix() for p in ROOT.glob('**/index.html')
             if 'werkzeuge' not in p.parts and p.parent != ROOT and 'ratgeber/' not in p.as_posix().replace('ratgeber/index', '')]
    fehlt = [f for f in fehlt if f not in SEITEN and 'erfolg' not in f]
    if fehlt: print('ACHTUNG, noch ohne eigenes Vorschaubild (in SEITEN eintragen):', ', '.join(fehlt))


if __name__ == '__main__':
    main()
