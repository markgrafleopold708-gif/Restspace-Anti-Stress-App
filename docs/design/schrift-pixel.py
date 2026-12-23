"""Liest Jersey 10 als Pixelraster aus, damit geschriebener Text im Spiel „Wut wegwerfen“ mitknittern kann.
Aufruf: python3 docs/design/schrift-pixel.py (benötigt Pillow und npm install)
Je Zeichen: [Breite, oberste Zeile, Zeile, Zeile, ...], jede Zeile als Bitmuster, Bit 0 = links. Ein Pixel = 75 von 1400 Einheiten."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).parents[2]
F = ImageFont.truetype(ROOT / 'node_modules/@expo-google-fonts/jersey-10/400Regular/Jersey10_400Regular.ttf', 1400)
P, UP, DOWN, LEFT = 75, 15, 5, 2
chars = [chr(c) for c in [*range(33, 127), *range(161, 256)] if c != 173] + list('„“”‚‘’…–—€ŒœŠšŽž')
out = {' ': [round(F.getlength(' ') / P), 0]}
for ch in chars:
    im = Image.new('1', (P * 24, P * (UP + DOWN)))
    ImageDraw.Draw(im).text((P * LEFT, P * UP), ch, fill=1, font=F, anchor='ls')
    rows = [sum(1 << x for x in range(24) if im.getpixel((x * P + 37, y * P + 37))) >> LEFT for y in range(UP + DOWN)]
    used = [y for y, r in enumerate(rows) if r]
    if used:
        out[ch] = [round(F.getlength(ch) / P), used[0], *rows[used[0]:used[-1] + 1]]
(ROOT / 'src/data/jersey-pixels.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
