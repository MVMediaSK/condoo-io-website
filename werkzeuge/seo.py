#!/usr/bin/env python3
"""SEO-Kopfangaben für alle indexierbaren Seiten setzen (idempotent).
Aufruf:  python3 werkzeuge/seo.py   (aus dem Ordner condoo-io-website)

Schreibt zwischen <!--#seo--> und <!--/seo--> im <head>:
canonical, Open Graph, Twitter Card und strukturierte Daten (JSON-LD).
Titel und Beschreibung kommen aus <title> und <meta name="description"> der Seite.
Das Teilen-Bild wird nur eingetragen, wenn /assets/og/condooos-share.jpg existiert.
Eigenes Teilen-Bild für eine Seite: /assets/og/<ordner>.jpg (1200×630), Alt-Text = Seitentitel – baut werkzeuge/seiten_teilen.py.
Nicht indexierte Seiten bekommen nur die Teilen-Angaben (<!--#teilen-->).
Videos für Google: Liste VIDEOS (neues Video dort eintragen).
Seiten mit noindex werden übersprungen.
Aktualisierungsdatum (dateModified + sitemap.xml lastmod): ändert sich nur, wenn sich der
Seiteninhalt (ohne SEO-Block) ändert – erkannt per Prüfsumme im Marker <!--#seo h=… d=…-->.
Die Kurzantwort aus <!--#kurz--> wird als „abstract“ eingetragen."""
import datetime, hashlib, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://condoo.io'
OG_IMG = ROOT / 'assets/og/condooos-share.jpg'

TODAY = datetime.date.today().isoformat()

ORG = {
    '@type': 'Organization', '@id': BASE + '/#org', 'name': 'condoo Systems OOD', 'brand': {'@type': 'Brand', 'name': 'condooOS'},
    'url': BASE + '/', 'logo': BASE + '/assets/icons/icon-512.png', 'email': 'kontakt@condoo.systems', 'vatID': 'BG207078733',
    'sameAs': ['https://www.youtube.com/@condooOS', 'https://www.facebook.com/condoo.os', 'https://www.instagram.com/condoo.os'],
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Rilski Manastir 68', 'postalCode': '9022', 'addressLocality': 'Varna', 'addressCountry': 'BG'},
}
APP = {
    '@type': 'SoftwareApplication', '@id': BASE + '/#app', 'name': 'condooOS', 'applicationCategory': 'BusinessApplication',
    'operatingSystem': 'Web', 'url': BASE + '/', 'publisher': {'@id': BASE + '/#org'}, 'inLanguage': 'de',
    'description': 'All-in-One-Plattform für Europa: Websites, Funnels, CRM, Kommunikation, Automationen, Kalender, Kurse und KI in einem System. Server in Frankfurt.',
    'offers': {'@type': 'Offer', 'price': '97.00', 'priceCurrency': 'EUR', 'url': BASE + '/preise/', 'availability': 'https://schema.org/InStock',
               'priceSpecification': {'@type': 'UnitPriceSpecification', 'price': '97.00', 'priceCurrency': 'EUR', 'valueAddedTaxIncluded': False, 'unitText': 'Monat'}},
}

# Videos je Seite → VideoObject: (Name, Beschreibung, Datei, Vorschaubild, Datum, Dauer)
VIDEOS = {
    '.': [('condooOS – der ganze Film', 'condooOS im Überblick: Websites, Funnels, CRM, Kommunikation, Automationen, Kurse und KI in einem System.',
           'condooos-film-v2.mp4', 'condooos-film-poster.jpg', '2026-11-28', 'PT1M54S'),
          ('condooOS in 45 Sekunden', 'Das Promo-Video zu condooOS, der All-in-One-Software für Unternehmen in Europa.',
           'condooos-promo-v2.mp4', 'condooos-promo-45s-poster.jpg', '2026-11-28', 'PT45S')],
    'condoo-paws': [('condoo.Paws – Software, die Spuren hinterlässt', 'Wie aus condooOS-Abos Hilfe für Straßentiere in Varna (Bulgarien) und Umgebung wird: Futter, Wasser und medizinische Versorgung.',
                     'condoo-paws-film.mp4', 'condoo-paws-film-poster.webp', '2026-12-22', 'PT1M18S')],
    'gebuehren': [('condooOS: Warum zahle ich manches extra?', 'Die Kosten von condooOS einfach erklärt: Die Grundgebühr ist das Auto mit Vollausstattung, der Verbrauch der Sprit und 10 € Guthaben pro Monat sind in Complete enthalten.',
                   'condooos-kosten-erklaert.mp4', 'condooos-kosten-erklaert-poster.webp', '2026-12-23', 'PT1M34S')],
}

def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def faq(t):
    items = []
    for q, a in re.findall(r'<details[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>', t, re.S):
        q, a = text(q), text(a)
        if q and a:
            items.append({'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}})
    return items

def hash_of(t):
    # ohne SEO-Block und ohne ?v=… (Cache-Versionen ändern den Inhalt nicht)
    t = re.sub(r'<!--#seo.*?<!--/seo-->', '', t, flags=re.S)
    return hashlib.sha1(re.sub(r'\?v=\w+', '', t).encode()).hexdigest()[:10]

def build(page, t, mod):
    rel = page.parent.relative_to(ROOT).as_posix()
    url = BASE + '/' + ('' if rel == '.' else rel + '/')
    title = text(re.search(r'<title>(.*?)</title>', t, re.S).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', t).group(1))
    e = lambda s: html.escape(s, quote=True)
    art = re.search(r'<!--#artikel datum=([\d-]+) geaendert=([\d-]+)(?: foto=([a-z0-9-]+))?-->', t)  # Ratgeber-Artikel
    tags = [f'<link rel="canonical" href="{url}">',
            f'<meta property="og:type" content="{"article" if art else "website"}">', '<meta property="og:site_name" content="condooOS">',
            '<meta property="og:locale" content="de_DE">', f'<meta property="og:url" content="{url}">',
            f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(desc)}">',
            '<meta name="twitter:card" content="summary_large_image">', f'<meta name="twitter:title" content="{e(title)}">',
            f'<meta name="twitter:description" content="{e(desc)}">']
    if OG_IMG.exists():
        img = BASE + '/assets/og/condooos-share.jpg'
        img_alt = 'condooOS – Die All-in-One für Europa'
        if art and (ROOT / f'assets/ratgeber/teilen/{page.parent.name}.jpg').exists():  # aus ratgeber_teilen.py
            img, img_alt = f'{BASE}/assets/ratgeber/teilen/{page.parent.name}.jpg', title
        elif rel != '.' and (ROOT / f'assets/og/{rel}.jpg').exists():
            img, img_alt = f'{BASE}/assets/og/{rel}.jpg', title
        tags += [f'<meta property="og:image" content="{img}">', '<meta property="og:image:width" content="1200">',
                 '<meta property="og:image:height" content="630">', f'<meta property="og:image:alt" content="{e(img_alt)}">',
                 f'<meta name="twitter:image" content="{img}">']
    graph = [ORG]
    k = re.search(r'<p class="kurz-a">(.*?)</p>', t, re.S)
    page_ld = {'@type': 'WebPage', '@id': url, 'url': url, 'name': title, 'description': desc, 'inLanguage': 'de', 'isPartOf': {'@id': BASE + '/#web'}, 'dateModified': mod}
    if k:
        page_ld['abstract'] = text(k.group(1))
    if rel == '.':
        graph += [{'@type': 'WebSite', '@id': BASE + '/#web', 'url': BASE + '/', 'name': 'condooOS', 'inLanguage': 'de', 'publisher': {'@id': BASE + '/#org'}}, page_ld, APP]
    else:
        graph.append({**page_ld,
                      'breadcrumb': {'@type': 'BreadcrumbList', 'itemListElement': [
                          {'@type': 'ListItem', 'position': 1, 'name': 'condooOS', 'item': BASE + '/'},
                          {'@type': 'ListItem', 'position': 2, 'name': title.split(' – ')[0].split(' · ')[0], 'item': url}]}})
        if rel in ('preise', 'features'):
            graph.append(APP)
    if art:
        kopfzeile = text(re.search(r'<h1>(.*?)</h1>', t, re.S).group(1))
        graph[-1]['breadcrumb']['itemListElement'][1:] = [
            {'@type': 'ListItem', 'position': 2, 'name': 'Ratgeber', 'item': BASE + '/ratgeber/'},
            {'@type': 'ListItem', 'position': 3, 'name': kopfzeile, 'item': url}]
        graph.append({'@type': 'BlogPosting', '@id': url + '#artikel', 'headline': kopfzeile, 'description': desc, 'inLanguage': 'de',
                      'datePublished': art.group(1), 'dateModified': art.group(2), 'mainEntityOfPage': {'@id': url},
                      'author': {'@id': BASE + '/#org'}, 'publisher': {'@id': BASE + '/#org'}, 'image': f'{BASE}/assets/ratgeber/{art.group(3)}.webp' if art.group(3) else img if OG_IMG.exists() else BASE + '/assets/icons/icon-512.png'})
    for n, (name, info, datei, bild, datum, dauer) in enumerate(VIDEOS.get(rel, []), 1):
        graph.append({'@type': 'VideoObject', '@id': f'{url}#video-{n}', 'name': name, 'description': info, 'inLanguage': 'de',
                      'contentUrl': f'{BASE}/assets/video/{datei}', 'thumbnailUrl': f'{BASE}/assets/video/{bild}',
                      'uploadDate': datum + 'T12:00:00+01:00', 'duration': dauer, 'publisher': {'@id': BASE + '/#org'}})
    q = faq(t)
    if q:
        graph.append({'@type': 'FAQPage', '@id': url + '#faq', 'mainEntity': q})
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    return f'<!--#seo h={hash_of(t)} d={mod}-->\n' + '\n'.join(tags) + f'\n<script type="application/ld+json">{ld}</script>\n<!--/seo-->'

def teilen(page, t):
    """Nicht indexierte Seiten (Checkout, Onboarding, Rechtliches): nur Teilen-Angaben, wenn es ein eigenes Bild gibt."""
    rel = page.parent.relative_to(ROOT).as_posix()
    d = re.search(r'<meta name="description" content="([^"]*)"', t)
    if not d or not (ROOT / f'assets/og/{rel}.jpg').exists():
        return t
    title, desc, e = text(re.search(r'<title>(.*?)</title>', t, re.S).group(1)), html.unescape(d.group(1)), lambda s: html.escape(s, quote=True)
    img = f'{BASE}/assets/og/{rel}.jpg'
    og = {'type': 'website', 'site_name': 'condooOS', 'locale': 'de_DE', 'url': f'{BASE}/{rel}/', 'title': title, 'description': desc,
          'image': img, 'image:width': '1200', 'image:height': '630', 'image:alt': title}
    block = '<!--#teilen-->\n' + '\n'.join(f'<meta property="og:{k}" content="{e(v)}">' for k, v in og.items()) \
        + f'\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="{img}">\n<!--/teilen-->'
    if '<!--#teilen-->' in t:
        return re.sub(r'<!--#teilen-->.*?<!--/teilen-->', lambda m: block, t, flags=re.S)
    return t.replace('</head>', block + '\n</head>', 1)

lastmod = {}
for page in sorted(ROOT.glob('**/index.html')):
    if '.git' in page.parts or page.name.startswith('._') or 'werkzeuge' in page.parts:
        continue
    t = page.read_text(encoding='utf-8')
    if re.search(r'<meta name="robots" content="[^"]*noindex', t):
        neu = teilen(page, t)
        if neu != t:
            page.write_text(neu, encoding='utf-8'); print('Teilen:', page.relative_to(ROOT))
        continue
    old = re.search(r'<!--#seo h=(\w+) d=([\d-]+)-->', t)
    mod = old.group(2) if old and old.group(1) == hash_of(t) else TODAY
    am = re.search(r'<!--#artikel datum=[\d-]+ geaendert=([\d-]+)[^>]*-->', t)
    if am:
        mod = am.group(1)  # Ratgeber: Datum kommt aus dem Artikel selbst
    rel = page.parent.relative_to(ROOT).as_posix()
    lastmod[BASE + '/' + ('' if rel == '.' else rel + '/')] = mod
    block = build(page, t, mod)
    if re.search(r'<!--#seo[ -]', t):
        neu = re.sub(r'<!--#seo[^>]*-->.*?<!--/seo-->', lambda m: block, t, flags=re.S)
    else:
        neu = t.replace('</head>', block + '\n</head>', 1)
    if neu != t:
        page.write_text(neu, encoding='utf-8')
        print('SEO:', page.relative_to(ROOT))

sm = ROOT / 'sitemap.xml'
if sm.exists():
    x = sm.read_text(encoding='utf-8')
    y = re.sub(r'<loc>([^<]+)</loc><lastmod>([^<]*)</lastmod>', lambda m: f'<loc>{m.group(1)}</loc><lastmod>{lastmod.get(m.group(1), m.group(2))}</lastmod>', x)
    if y != x:
        sm.write_text(y, encoding='utf-8'); print('Sitemap: lastmod aktualisiert')
