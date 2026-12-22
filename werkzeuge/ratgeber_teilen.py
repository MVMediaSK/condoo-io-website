#!/usr/bin/env python3
"""Vorschaubilder fürs Teilen (Facebook, LinkedIn, WhatsApp …): assets/ratgeber/teilen/<slug>.jpg, 1200×630.
Links Kategorie, Überschrift und condooOS-Logo, rechts das Titelfoto. Ohne Foto läuft das Blau über die ganze Breite.
Aufruf:  python3 werkzeuge/ratgeber_teilen.py   (baut nur neue oder geänderte; --alle baut alle neu)
Im Artikelkopf: fotofokus = Stelle im Foto, die zu sehen sein soll (0 = ganz links, 100 = ganz rechts, sonst 50).
Braucht Pillow (pip install pillow)."""
import hashlib, pathlib, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "werkzeuge"))
from ratgeber_bauen import laden
TEILE, ZIEL = ROOT / "werkzeuge/ratgeber/teilen", ROOT / "assets/ratgeber/teilen"
W, H, P, NAVY, STAND = 1200, 630, 600, (14, 26, 43), "1"
VERLAUF = ((42, 77, 209), (75, 162, 227), (85, 181, 166))


def schrift(gewicht, gr):
    return ImageFont.truetype(str(TEILE / f"sg{gewicht}.ttf"), gr * 2)


def breite(d, text, f, gr):
    return d.textlength(text, font=f) - len(text) * gr * .06


def umbruch(d, titel, f, gr, platz):
    zeilen, l = [], ""
    for wort in titel.split():
        n = (l + " " + wort).strip()
        if l and breite(d, n, f, gr) > platz:
            zeilen.append(l); l = wort
        else:
            l = n
    return zeilen + [l]


def foto_pfad(foto):  # „name“ = Ratgeber-Foto, „ordner/name.webp“ = Foto aus assets/ (seiten_teilen.py)
    return ROOT / "assets" / foto if "/" in foto else ROOT / f"assets/ratgeber/{foto}.webp"


def baue(a, ziel):
    im = Image.new("RGB", (W * 2, H * 2), NAVY)
    d = ImageDraw.Draw(im)
    if a.get("foto"):
        b = Image.open(foto_pfad(a["foto"])).convert("RGB")
        pb = (W - P) * 2
        m = max(H * 2 / b.height, pb / b.width)  # Fläche immer ganz füllen, auch bei schmalen Hochformaten
        b = b.resize((max(round(b.width * m), pb), round(b.height * m)), Image.LANCZOS)
        links = min(max(round(b.width * float(a.get("fotofokus") or 50) / 100 - pb / 2), 0), b.width - pb)
        im.paste(b.crop((links, 0, links + pb, H * 2)), (P * 2, 0))
        kante, platz = P * 2, (P - 64 - 44) * 2
    else:
        kante, platz = 0, (W - 64 - 120) * 2
    for y in range(H * 2):
        t = y / (H * 2) * 2; i = int(t); k = t - i
        d.line([(kante, y), (kante + 11, y)], fill=tuple(int(VERLAUF[i][n] + (VERLAUF[i + 1][n] - VERLAUF[i][n]) * k) for n in range(3)))
    for gr in range(64 if a.get("foto") else 84, 35, -2):
        f = schrift(500, gr); z = umbruch(d, a["titel"], f, gr, platz)
        if len(z) * gr * 1.1 <= 345 and all(breite(d, q, f, gr) <= platz for q in z) and (len(z) == 1 or len(z[-1]) > 5 or gr < 50): break  # kein kurzes Wort allein in der letzten Zeile
    d.text((128, 120), a["kategorie"], font=schrift(600, 26), fill=(104, 210, 191))
    y = 224
    for q in z:
        x = 128
        for i, ch in enumerate(q):  # enger gesetzt, wie auf der Website
            d.text((x, y), ch, font=f, fill="white")
            x += d.textlength(q[i:i + 2], font=f) - (d.textlength(q[i + 1], font=f) if i + 1 < len(q) else 0) - gr * .06
        y += gr * 2.2
    logo = Image.open(TEILE / "logo-hell.png").convert("RGBA")
    im.paste(logo, (128, (H - 56) * 2 - logo.height), logo)
    im.resize((W, H), Image.LANCZOS).save(ziel, quality=88, optimize=True, comment=kennung(a).encode())


def kennung(a):
    roh = "|".join(str(a.get(k) or "") for k in ("titel", "kategorie", "foto", "fotofokus")) + STAND
    if a.get("foto"): roh += hashlib.md5(foto_pfad(a["foto"]).read_bytes()).hexdigest()
    return hashlib.md5(roh.encode()).hexdigest()


def main():
    artikel, fehler = laden()
    if fehler: sys.exit("Erst ratgeber_bauen.py --pruefen in Ordnung bringen")
    ZIEL.mkdir(parents=True, exist_ok=True)
    for a in artikel:
        ziel = ZIEL / f"{a['slug']}.jpg"
        if "--alle" not in sys.argv and ziel.exists() and Image.open(ziel).info.get("comment", b"") == kennung(a).encode(): continue
        baue(a, ziel); print("Vorschaubild:", ziel.name, ziel.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
