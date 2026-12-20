#!/usr/bin/env python3
"""Foto für den Ratgeber einbauen.
Aufruf:  python3 werkzeuge/ratgeber_bild.py <bild-url-oder-datei> <name>
Macht daraus assets/ratgeber/<name>.webp (1600 px), <name>-800.webp und <name>-og.jpg (1200×630, fürs Teilen).
Braucht Pillow (pip install pillow)."""
import io, pathlib, re, sys, urllib.request
from PIL import Image, ImageOps
ROOT = pathlib.Path(__file__).resolve().parent.parent
quelle, name = sys.argv[1], sys.argv[2]
if not re.fullmatch(r"[a-z0-9-]+", name):
    sys.exit("Name nur a-z, 0-9 und Bindestrich")
if quelle.startswith("https://"):
    daten = urllib.request.urlopen(urllib.request.Request(quelle, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read()
else:
    daten = pathlib.Path(quelle).read_bytes()
bild = ImageOps.exif_transpose(Image.open(io.BytesIO(daten))).convert("RGB")
if bild.width < 1200:
    sys.exit(f"Bild zu klein: {bild.width} px (mindestens 1200)")
ziel = ROOT / "assets/ratgeber"
ziel.mkdir(exist_ok=True)
bild = ImageOps.fit(bild, (1600, 1067), Image.LANCZOS)
bild.save(ziel / f"{name}.webp", quality=80, method=6)
bild.resize((800, 534), Image.LANCZOS).save(ziel / f"{name}-800.webp", quality=78, method=6)
ImageOps.fit(bild, (1200, 630), Image.LANCZOS).save(ziel / f"{name}-og.jpg", quality=84, optimize=True)
print("fertig:", name, *(f"{f.name} {f.stat().st_size // 1024} KB" for f in sorted(ziel.glob(name + "*")) if not f.name.startswith("._")))
