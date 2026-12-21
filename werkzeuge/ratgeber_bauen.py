#!/usr/bin/env python3
"""Ratgeber (condoo.io/ratgeber/) aus Markdown bauen.
Aufruf:  python3 werkzeuge/ratgeber_bauen.py            (prüfen und bauen)
         python3 werkzeuge/ratgeber_bauen.py --pruefen  (nur prüfen)
Quelle:  werkzeuge/ratgeber/artikel/<slug>.md   Ziel: ratgeber/<slug>/index.html + ratgeber/index.html
Schlägt die Prüfung fehl, wird NICHTS geschrieben (Exit-Code 1).
Danach immer: teile_sync.py, version.py, seo.py. Entwürfe (status: entwurf) werden geprüft, aber nicht gebaut
(mit --vorschau doch – nur für die lokale Vorschau)."""
import datetime, html, pathlib, re, shutil, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
Q = ROOT / "werkzeuge/ratgeber"
ZIEL = ROOT / "ratgeber"
sys.path.insert(0, str(Q))
sys.dont_write_bytecode = True
from motive import MOTIVE, bild
MONATE = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
KATEGORIEN = ("Kunden gewinnen", "KI im Alltag", "Recht & Steuern", "Ordnung im Business", "Website & Domains", "Vergleiche")
PFLICHT = ("titel", "seitentitel", "beschreibung", "kurz", "datum", "kategorie", "motiv", "faktenblatt")
VERBOTEN = ("revolutionär", "gamechanger", "game-changer", "nahtlos", "in der heutigen", "digitale landschaft", "garantiert", "rechtssicher", "100 % dsgvo", "dsgvo-konform garantiert")


def datum_de(d):
    return f"{d.day}. {MONATE[d.month - 1]} {d.year}"


def esc(s):
    return html.escape(str(s), quote=True)


def slugify(s):
    s = s.lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss"), ("é", "e"), ("ú", "u")):
        s = s.replace(a, b)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


# ---------------------------------------------------------------- Kopfdaten lesen
def kopf_lesen(text, start, ende):
    meta = {}
    if text.startswith(start):
        k, _, rest = text[len(start):].partition(ende)
        for zeile in k.strip().splitlines():
            if ":" in zeile:
                a, _, b = zeile.partition(":")
                meta[a.strip()] = b.strip()
        text = rest.lstrip("\n")
    return meta, text


# ---------------------------------------------------------------- Mini-Markdown
def inline(t):
    t = esc(t).replace("&#x27;", "'")
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"`(.+?)`", r"<code>\1</code>", t)

    def link(m):
        txt, url = m.group(1), m.group(2).replace("&amp;", "&")
        extern = url.startswith("http") and "condoo.io" not in url.split("/")[2]
        attr = ' target="_blank" rel="noopener"' if extern else ""
        if extern and "ref=" in url:  # Partner-/Empfehlungslink für Google kennzeichnen
            attr = ' target="_blank" rel="sponsored noopener"'
        return f'<a href="{esc(url)}"{attr}>{txt}</a>'

    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, t)
    return t


def markdown(md):
    zeilen = md.replace("\r\n", "\n").split("\n")
    out, i, toc = [], 0, []
    while i < len(zeilen):
        z = zeilen[i]
        s = z.strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):  # Vorlage zum Kopieren
            block = []
            i += 1
            while i < len(zeilen) and not zeilen[i].strip().startswith("```"):
                block.append(zeilen[i])
                i += 1
            i += 1
            out.append(f'<div class="rg-vorlage"><p>{"<br>".join(esc(b) for b in block)}</p><button type="button" data-kopieren>Text kopieren</button></div>')
            continue
        if s.startswith("<"):  # rohes HTML bis Leerzeile
            block = []
            while i < len(zeilen) and zeilen[i].strip():
                block.append(zeilen[i])
                i += 1
            out.append("\n".join(block))
            continue
        m = re.match(r"(#{2,4})\s+(.*)", s)
        if m:
            lvl, txt = len(m.group(1)), m.group(2)
            hid = slugify(re.sub(r"[*`]", "", txt))
            if lvl == 2:
                toc.append((hid, re.sub(r"[*`]", "", txt)))
            out.append(f'<h{lvl} id="{hid}">{inline(txt)}</h{lvl}>')
            i += 1
            continue
        if s.startswith("|"):
            rows = []
            while i < len(zeilen) and zeilen[i].strip().startswith("|"):
                rows.append([c.strip() for c in zeilen[i].strip().strip("|").split("|")])
                i += 1
            kopf = rows[0]
            body = [r for r in rows[1:] if not all(re.fullmatch(r":?-{2,}:?", c) for c in r)]
            h = "".join(f"<th>{inline(c)}</th>" for c in kopf)
            b = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body)
            out.append(f'<div class="tabelle"><table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>')
            continue
        if s.startswith("> "):
            block = []
            while i < len(zeilen) and zeilen[i].strip().startswith(">"):
                block.append(zeilen[i].strip()[1:].strip())
                i += 1
            out.append(f'<aside class="hinweis"><p>{inline(" ".join(block))}</p></aside>')
            continue
        if re.match(r"[-*]\s+", s) or re.match(r"\d+\.\s+", s):
            geordnet = bool(re.match(r"\d+\.\s+", s))
            tag = "ol" if geordnet else "ul"
            items = []
            while i < len(zeilen):
                t = zeilen[i].strip()
                m2 = re.match(r"(?:[-*]|\d+\.)\s+(.*)", t)
                if not m2:
                    break
                items.append(f"<li>{inline(m2.group(1))}</li>")
                i += 1
            out.append(f"<{tag}>{''.join(items)}</{tag}>")
            continue
        para = []
        while i < len(zeilen) and zeilen[i].strip() and not re.match(r"(#{2,4}\s|[-*]\s|\d+\.\s|>|\||<|```)", zeilen[i].strip()):
            para.append(zeilen[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out), toc



# ---------------------------------------------------------------- Laden und Prüfen
def laden():
    artikel, fehler = [], []
    faktenblaetter = {f.stem: f.read_text(encoding="utf-8") for f in (Q / "fakten").glob("*.md") if not f.name.startswith("._")}
    for f in sorted((Q / "artikel").glob("*.md")):
        if f.name.startswith("._"):
            continue
        a, text = kopf_lesen(f.read_text(encoding="utf-8"), "---\n", "\n---")
        a["slug"], a["text"] = f.stem, text
        F = lambda s: fehler.append(f"{f.name}: {s}")
        fehlt = [k for k in PFLICHT if not a.get(k)]
        if fehlt:
            F("fehlt: " + ", ".join(fehlt))
            continue
        try:
            a["d"] = datetime.date.fromisoformat(a["datum"])
            a["geaendert"] = datetime.date.fromisoformat(a.get("aktualisiert") or a["datum"])
        except ValueError:
            F("Datum muss JJJJ-MM-TT sein")
            continue
        if a["motiv"] not in MOTIVE: F(f"Motiv unbekannt: {a['motiv']} (möglich: {', '.join(MOTIVE)})")
        if a["kategorie"] not in KATEGORIEN: F(f"Kategorie unbekannt: {a['kategorie']}")
        if not re.fullmatch(r"[a-z0-9-]+", f.stem): F("Dateiname nur a-z, 0-9 und Bindestrich")
        if len(a["seitentitel"]) > 62: F(f"seitentitel zu lang ({len(a['seitentitel'])}, max. 62)")
        if not 100 <= len(a["beschreibung"]) <= 160: F(f"beschreibung {len(a['beschreibung'])} Zeichen (100–160)")
        worte = len(re.findall(r"\w+", text))
        a["worte"] = worte
        if not 650 <= worte <= 1800: F(f"{worte} Wörter (650–1800)")
        if len(re.findall(r"^## ", text, re.M)) < 4: F("mindestens vier ##-Überschriften")
        if re.search(r"^# ", text, re.M): F("keine #-Überschrift im Text (der Titel kommt aus dem Kopf)")
        fotos = re.findall(r"^\[\[foto: ([a-z0-9-]+) \| .{15,}\]\]$", text, re.M)
        if text.count("[[foto") != len(fotos): F("Foto-Zeile muss so aussehen: [[foto: name | Bildbeschreibung]]")
        if a.get("foto"):
            fotos.append(a["foto"])
            if len(a.get("fototext", "")) < 15: F("fototext (Bildbeschreibung) fehlt")
            if text.count("\n[[mockup]]\n") != 1: F("genau eine Zeile [[mockup]] im Text nötig")
        if len(fotos) > 2: F("höchstens zwei Fotos je Artikel")
        for n in fotos:
            if not (ROOT / f"assets/ratgeber/{n}.webp").exists(): F(f"Foto fehlt: assets/ratgeber/{n}.webp")
        klein = (text + a["titel"] + a["kurz"] + a["beschreibung"]).lower()
        for w in VERBOTEN:
            if w in klein: F(f"verbotene Formulierung: „{w}“")
        if re.search(r"\b(TODO|XXX|Lorem)\b", text): F("Platzhalter im Text")
        fb = faktenblaetter.get(a["faktenblatt"])
        if fb is None:
            F(f"Faktenblatt fehlt: {a['faktenblatt']}")
        else:
            for url in re.findall(r"\]\((https?://[^)\s]+)\)", text):
                if url not in fb: F(f"Link steht nicht im Faktenblatt: {url}")
        for pfad in re.findall(r"\]\((/[^)#\s]*)", text):
            ziel = ROOT / pfad.strip("/") / "index.html"
            quelle = Q / "artikel" / (pfad.strip("/").split("/")[-1] + ".md")
            if not ziel.exists() and not (pfad.startswith("/ratgeber/") and quelle.exists()): F(f"interner Link führt ins Leere: {pfad}")
        if a["kategorie"] == "Recht & Steuern":
            if "## Quellen" not in text: F("Rechtsthema ohne Abschnitt „## Quellen“")
            if a.get("freigabe") != "marco" and a.get("status") != "entwurf": F("Rechtsthema ohne „freigabe: marco“ darf nur Entwurf sein")
        artikel.append(a)
    artikel.sort(key=lambda a: (a["datum"], int(a.get("rang") or 0)), reverse=True)
    return artikel, fehler


# ---------------------------------------------------------------- Seiten
def rahmen(titel, beschreibung, inhalt):
    vorlage = (ROOT / "dsgvo/index.html").read_text(encoding="utf-8")
    kopf = re.search(r"<!--#kopf-->.*?<!--/kopf-->", vorlage, re.S).group(0)
    fuss = re.search(r"<!--#fuss-->.*?<!--/fuss-->", vorlage, re.S).group(0)
    css = lambda p: f'<link rel="stylesheet" href="{p}">'
    return f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0E1A2B">
<title>{esc(titel)}</title>
<meta name="description" content="{esc(beschreibung)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/space-grotesk-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
{css("/assets/fonts/fonts.css")}
{css("/assets/site/basis.css")}
{css("/assets/site/seiten.css")}
<script src="/assets/site/site.js" defer></script>
{css("/assets/site/ratgeber.css")}
<script src="/assets/site/ratgeber.js" defer></script>
{css("/assets/site/footer.css")}
</head>
<body>
<a class="skip" href="#main">Zum Inhalt</a>
{kopf}
<main id="main">
{inhalt}
</main>
{fuss}
</body>
</html>
"""


def foto(name, text, groesse, sofort=False):
    laden_ = 'fetchpriority="high"' if sofort else 'loading="lazy"'
    return (f'<img src="/assets/ratgeber/{name}.webp" srcset="/assets/ratgeber/{name}-800.webp 800w, /assets/ratgeber/{name}.webp 1600w" '
            f'sizes="{groesse}" width="1600" height="1067" alt="{esc(text)}" {laden_} decoding="async">')


def titelbild(a, groesse, sofort=False):
    if a.get("foto"):
        return f'<div class="rg-bild">{foto(a["foto"], a["fototext"], groesse, sofort)}</div>'
    return bild(a["motiv"])


def bilder_einsetzen(a, h):
    h = h.replace("<p>[[mockup]]</p>", f'<figure class="rg-mockup">{bild(a["motiv"])}</figure>' if a.get("foto") else "")
    return re.sub(r"<p>\[\[foto: ([a-z0-9-]+) \| (.+?)\]\]</p>", lambda m: f'<figure class="rg-foto">{foto(m.group(1), html.unescape(m.group(2)), "(max-width:900px) 92vw, 780px")}</figure>', h)


def minuten(a):
    return max(2, round(a["worte"] / 200))


KAT_FARBE = {"Kunden gewinnen": "kunden", "KI im Alltag": "ki", "Recht & Steuern": "recht", "Website & Domains": "web"}


def kat_k(kat):
    return KAT_FARBE.get(kat, "web")


def karte(a, gross=False):
    h = "h2" if gross else "h3"
    return (f'<a class="rg-karte{" rg-gross" if gross else ""}" href="/ratgeber/{a["slug"]}/">{titelbild(a, "(max-width:600px) 92vw, 680px" if gross else "(max-width:600px) 92vw, 400px", gross)}'
            f'<div class="rg-kt"><span class="rg-kat" data-k="{kat_k(a["kategorie"])}">{esc(a["kategorie"])}</span><{h}>{esc(a["titel"])}</{h}><p>{esc(a["beschreibung"])}</p>'
            f'<span class="rg-meta">{datum_de(a["d"])} · {minuten(a)} Min. Lesezeit</span></div></a>')


def faq_umbauen(h):
    m = re.search(r'(<h2 id="haeufige-fragen">.*?</h2>)(.*?)(?=<h2|\Z)', h, re.S)
    if not m:
        return h
    d = "".join(f"<details><summary>{q}</summary>{x.strip()}</details>" for q, x in re.findall(r"<h3[^>]*>(.*?)</h3>(.*?)(?=<h3|\Z)", m.group(2), re.S))
    return h[:m.start()] + m.group(1) + f'<div class="faq-list">{d}</div>' + h[m.end():]


def artikel_html(a, alle):
    h, toc = markdown(a["text"])
    h = bilder_einsetzen(a, faq_umbauen(h))
    h = re.sub(r'<h2 id="quellen">.*\Z', lambda m: f'<section class="rg-quellen">{m.group(0)}</section>', h, flags=re.S)
    inhalt = "".join(f'<li><a href="#{i}">{esc(n)}</a></li>' for i, n in toc if i != "quellen")
    andere = [x for x in alle if x is not a]
    andere.sort(key=lambda x: x["kategorie"] != a["kategorie"])
    recht = '<p class="rg-klein">Dieser Artikel erklärt das Thema allgemein und ist keine Rechts- oder Steuerberatung. Für Deinen Fall frag bitte Deine Steuerberatung oder eine Anwaltskanzlei.</p>' if a["kategorie"] == "Recht & Steuern" or a.get("rechtshinweis") == "ja" else ""
    stand = f' · aktualisiert am <time datetime="{a["geaendert"]}">{datum_de(a["geaendert"])}</time>' if a["geaendert"] != a["d"] else ""
    weiter = f'<section class="rg-weiter"><div class="wrap"><h2>Weiterlesen</h2><div class="rg-raster">{"".join(karte(x) for x in andere[:3])}</div></div></section>' if andere else ""
    return rahmen(a["seitentitel"], a["beschreibung"], f"""<!--#artikel datum={a["d"]} geaendert={a["geaendert"]}{" foto=" + a["foto"] if a.get("foto") else ""}-->
<article class="rg-artikel">
<header class="rg-kopf"><div class="wrap"><div>
  <nav class="rg-pfad" aria-label="Brotkrumen"><a href="/ratgeber/">Ratgeber</a><span aria-hidden="true">/</span><span class="rg-kat" data-k="{kat_k(a["kategorie"])}">{esc(a["kategorie"])}</span></nav>
  <h1>{esc(a["titel"])}</h1>
  <p class="rg-meta">condooOS Team · <time datetime="{a["d"]}">{datum_de(a["d"])}</time>{stand} · {minuten(a)} Min. Lesezeit</p>
  </div>{titelbild(a, "(max-width:900px) 92vw, 560px", True)}
</div></header>
<div class="wrap rg-spalten">
  <aside class="rg-toc"><details open><summary>Inhalt</summary><ol>{inhalt}</ol></details></aside>
  <div class="rg-text">
<!--#kurz--><div class="kurz-box"><p class="kurz-k">Kurz gesagt</p><p class="kurz-a">{inline(a["kurz"])}</p></div>
{h}
{recht}<p class="rg-klein">Wir nutzen KI beim Schreiben unserer Artikel und für die Fotos. Fehler entdeckt? <a href="/kontakt/">Schreib uns</a>, wir korrigieren es.</p>
  </div>
</div>
</article>
<section class="final">
  <div class="wrap final-in">
    <h2>{esc(a.get("cta_titel") or "Bring alles zusammen.")}</h2>
    <p>{esc(a.get("cta_text") or "condooOS vereint CRM, Termine, Nachrichten und Automationen in einem System. 10 Tage kostenlos testen.")}</p>
    <a class="btn btn-light" href="/checkout-complete">Jetzt starten <span aria-hidden="true">→</span></a>
  </div>
</section>
{weiter}""")


def uebersicht(artikel):
    kats = [k for k in KATEGORIEN if any(a["kategorie"] == k for a in artikel[1:])]
    filter_ = "".join(f'<button type="button" data-kat="{esc(k)}" aria-pressed="false">{esc(k)}</button>' for k in kats)
    karten = "".join(karte(a).replace('class="rg-karte"', f'class="rg-karte" data-kat="{esc(a["kategorie"])}"', 1) for a in artikel[1:])
    return rahmen("Ratgeber für Selbstständige und kleine Firmen · condooOS",
        "Praktische Artikel über Kundengewinnung, KI, Recht und Ordnung im Business. Verständlich erklärt, mit Vorlagen zum Kopieren und Quellen.", f"""
<section class="rg-start"><div class="wrap">
  <h1>Ratgeber</h1>
  <p class="lead">Antworten auf Fragen, die Dir im Alltag Zeit, Kunden oder Nerven kosten. Kurz erklärt, mit Vorlagen und Quellen.</p>
  {karte(artikel[0], True)}
</div></section>
<section class="rg-liste"><div class="wrap">
  <div class="rg-filter" role="group" aria-label="Nach Thema filtern"><button type="button" data-kat="" aria-pressed="true">Alle</button>{filter_}</div>
  <div class="rg-raster">{karten}</div>
</div></section>""")


def abschnitt(datei, marke_a, marke_e, neu, vor):
    t = datei.read_text(encoding="utf-8")
    if marke_a in t:
        t = re.sub(re.escape(marke_a) + r".*?" + re.escape(marke_e), lambda m: marke_a + neu + marke_e, t, flags=re.S)
    else:
        t = t.replace(vor, marke_a + neu + marke_e + "\n" + vor, 1)
    datei.write_text(t, encoding="utf-8")


def main():
    artikel, fehler = laden()
    if fehler:
        print("PRÜFUNG FEHLGESCHLAGEN – nichts gebaut:\n- " + "\n- ".join(fehler))
        sys.exit(1)
    print(f"Prüfung ok: {len(artikel)} Artikel")
    if "--pruefen" in sys.argv:
        return
    heute = datetime.date.today()
    if "--vorschau" not in sys.argv:
        artikel = [a for a in artikel if a.get("status") != "entwurf" and a["d"] <= heute]
    if not artikel:
        print("Keine veröffentlichten Artikel"); return
    ZIEL.mkdir(exist_ok=True)
    slugs = {a["slug"] for a in artikel}
    for alt in ZIEL.iterdir():
        if alt.is_dir() and alt.name not in slugs: shutil.rmtree(alt)
    def schreiben(pfad, neu):
        # SEO-Block und Versionen der alten Fassung behalten, damit „geändert am“ stimmt
        if pfad.exists():
            m = re.search(r"<!--#seo.*?<!--/seo-->\n", pfad.read_text(encoding="utf-8"), re.S)
            if m: neu = neu.replace("</head>", m.group(0) + "</head>", 1)
        pfad.parent.mkdir(exist_ok=True)
        pfad.write_text(neu, encoding="utf-8")
    for a in artikel:
        schreiben(ZIEL / a["slug"] / "index.html", artikel_html(a, artikel))
    schreiben(ZIEL / "index.html", uebersicht(artikel))
    zeile = lambda u, d, p, f: f"\n  <url><loc>https://condoo.io/ratgeber/{u}</loc><lastmod>{d}</lastmod><changefreq>{f}</changefreq><priority>{p}</priority></url>"
    abschnitt(ROOT / "sitemap.xml", "<!--#ratgeber-->", "<!--/ratgeber-->", zeile("", max(a["geaendert"] for a in artikel), "0.8", "weekly") + "".join(zeile(a["slug"] + "/", a["geaendert"], "0.7", "monthly") for a in artikel) + "\n", "</urlset>")
    abschnitt(ROOT / "llms.txt", "<!--#ratgeber-->", "<!--/ratgeber-->", "\n## Ratgeber\n\n" + "\n".join(f"- [{a['titel']}](https://condoo.io/ratgeber/{a['slug']}/): {a['beschreibung']}" for a in artikel) + "\n", "## Kostenlose Tools")
    print("gebaut:", ", ".join(a["slug"] for a in artikel))


if __name__ == "__main__":
    main()
