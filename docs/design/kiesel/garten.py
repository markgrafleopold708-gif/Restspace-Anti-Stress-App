"""Zeichnet den Garten: Hintergrund am Abend und beim Aufblühen, dazu die Samenpäckchen. 1 Block = 5 Punkte in der App.
python3 garten.py schreibt nach assets/garten."""
import math
import random
from pathlib import Path
from PIL import Image
from mitmachen import BLUETEN, GARTEN

ZIEL = Path(__file__).parents[3] / 'assets' / 'garten'
BREIT, HOCH = 96, 190   # breiter als jedes iPhone, die Mitte ist immer zu sehen

ABEND = {'himmel': ['#141d2b', '#18232f', '#1c2a37', '#223340', '#2b3d49', '#38494f'], 'wolke': '#2f414e', 'wolkenrand': '#41545f', 'mond': '#ece3c4', 'mondschatten': '#cfc6a8',
         'stern': '#cdd6e0', 'berg': '#263842', 'huegel': '#24403f', 'huegel2': '#2a4a43', 'baum': '#1d3634', 'baumhell': '#2b4d45', 'stamm': '#2e2a2a',
         'wiese': ['#2f5447', '#2c4f43', '#294a3f'], 'halm': '#457462', 'halmhell': '#5b8a72', 'wand': '#4b4a52', 'wandhell': '#5a5860', 'dach': '#5c3b38', 'dachhell': '#734b45', 'fenster': '#e3c27a',
         'zaun': '#6d5f56', 'zaunhell': '#84756a', 'weg': '#4d574e', 'weghell': '#5e685c', 'stein': '#6b7270', 'steinhell': '#868d89', 'blume': ['#8a83a8', '#a37b80', '#a39a78']}
WARM = {'himmel': ['#3a2f4a', '#4a3850', '#614557', '#80565b', '#a56d5f', '#cc8e68'], 'wolke': '#a06a66', 'wolkenrand': '#dba27e', 'mond': '#fff0c8', 'mondschatten': '#f0d79c',
        'stern': '#f0dfd0', 'berg': '#6b4f5f', 'huegel': '#4d5f56', 'huegel2': '#567058', 'baum': '#3d5648', 'baumhell': '#7d8558', 'stamm': '#4a3833',
        'wiese': ['#5f8a5c', '#588356', '#507a51'], 'halm': '#83ab6c', 'halmhell': '#a9c47e', 'wand': '#8a6f68', 'wandhell': '#a8867a', 'dach': '#8f5148', 'dachhell': '#b56b58', 'fenster': '#ffe29a',
        'zaun': '#a08268', 'zaunhell': '#c5a483', 'weg': '#8c8a6c', 'weghell': '#a8a380', 'stein': '#8d8a83', 'steinhell': '#b3ab9d', 'blume': ['#b3a6d9', '#e0a3a8', '#e3c27a']}


def land(f):
    rnd = random.Random(7)
    im = Image.new('RGB', (BREIT, HOCH))

    def p(x, y, c):   # y zählt von unten
        if 0 <= x < BREIT and 0 <= y < HOCH:
            im.putpixel((int(x), HOCH - 1 - int(y)), tuple(bytes.fromhex(c[1:])))

    def r(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                p(x, y, c)
    # Himmel: Bänder, am Übergang gepunktet
    grenzen = [HOCH, 150, 131, 115, 102, 91, 0]
    for i, c in enumerate(f['himmel']):
        r(0, grenzen[i + 1], BREIT - 1, grenzen[i] - 1, c)
        if i:
            for x in range(BREIT):
                if x % 2 == 0:
                    p(x, grenzen[i], c)
                if x % 4 == 1:
                    p(x, grenzen[i] + 1, c)
    # Wolken
    for cx, cy, w in ((22, 106, 11), (55, 100, 9), (86, 101, 8)):
        for dx, dy, l in ((-w, 0, 2 * w), (-w + 3, 1, 2 * w - 7), (-w + 6, 2, w), (-w + 8, 3, w - 5)):
            r(cx + dx, cy + dy, cx + dx + l, cy + dy, f['wolke'])
        for x in range(cx - w + 6, cx + 6):
            p(x, cy + (3 if cx - w + 8 <= x <= cx + 3 else 2), f['wolkenrand'])
    # Berge und Hügel
    for x in range(BREIT):
        r(x, 0, x, int(83 + 6 * abs(((x + 9) % 38) / 19 - 1) * 1.7 + 1.5 * math.sin(x / 3)), f['berg'])
    for x in range(BREIT):
        r(x, 0, x, int(79 + 4 * math.sin(x / 13 + 1)), f['huegel'])
    # Wald auf dem Hügel
    for x in list(range(2, 30, 4)) + list(range(80, 96, 4)):
        fuss, h = int(77 + 4 * math.sin(x / 13 + 1)), rnd.randrange(7, 12)
        for j in range(h):
            b = (h - j) * 3 // h
            r(x - b, fuss + j, x + b, fuss + j, f['baum'])
            if j % 3 == 1:
                p(x - b, fuss + j, f['baumhell'])
    for x in range(BREIT):
        r(x, 0, x, int(74 + 2.4 * math.sin(x / 11 + 4)), f['huegel2'])
    # Häuschen mit Licht
    r(59, 74, 72, 81, f['wand'])
    r(59, 74, 62, 81, f['wandhell'])
    for j in range(6):
        r(57 + j, 82 + j, 74 - j, 82 + j, f['dachhell'] if j % 2 else f['dach'])
    r(69, 84, 70, 89, f['wand'])
    for i, y in enumerate((91, 93, 95)):
        r(69 + i, y, 70 + i, y, f['wolkenrand'])
    r(64, 77, 66, 79, f['fenster'])
    p(65, 78, f['dach'])
    r(69, 74, 70, 78, f['stamm'])
    p(69, 76, f['fenster'])
    # Wiese in drei Tiefen
    for y in range(0, 73):
        c = f['wiese'][0 if y > 52 else 1 if y > 30 else 2]
        r(0, y, BREIT - 1, y, c)
    for g, c in ((53, f['wiese'][0]), (31, f['wiese'][1])):
        for x in range(BREIT):
            if (x * 7) % 5 < 2:
                p(x, g - 1, c)
    # Weg vom Haus nach vorn
    for y in range(0, 74):
        mitte = 69 + 9 * math.sin((73 - y) / 17) + (73 - y) * .12
        b = 1 + (73 - y) * .055
        for x in range(int(mitte - b), int(mitte + b) + 1):
            if (x + y * 3) % 7:
                p(x, y, f['weghell'] if (x * 3 + y * 5) % 11 == 0 else f['weg'])
    # Zaun
    for x in range(0, BREIT):
        if 66 <= x <= 72:
            continue
        for y in (71, 74):
            p(x, y, f['zaun'])
        if x % 5 == 2:
            r(x, 69, x + 1, 76, f['zaun'])
            r(x, 70, x, 76, f['zaunhell'])
    # Halme, kleine Blumen, Steine
    for _ in range(120):
        x, y = rnd.randrange(BREIT), rnd.randrange(2, 68)
        g = 1 if y > 45 else 2
        c = f['halm'] if rnd.random() < .7 else f['halmhell']
        for j in range(g):
            p(x, y + j, c)
        if y < 45:
            p(x - 1, y, c), p(x + 1, y, c), p(x + 1, y + 1, c)
    for _ in range(26):
        x, y = rnd.randrange(BREIT), rnd.randrange(4, 66)
        p(x, y, f['halm']), p(x, y + 1, rnd.choice(f['blume']))
    for x, y in ((12, 22), (15, 21), (90, 47), (18, 58), (86, 15)):
        r(x, y, x + 3, y + 1, f['stein'])
        r(x + 1, y + 2, x + 2, y + 2, f['steinhell'])
        p(x, y + 1, f['steinhell'])
    return im


def mond(f):
    im = Image.new('RGBA', (13, 13), (0, 0, 0, 0))
    for y in range(-6, 7):
        for x in range(-6, 7):
            if x * x + y * y <= 38:
                schatten = (x + 2) ** 2 + (y - 2) ** 2 > 40 or (x, y) in ((-1, 2), (0, 2), (2, -1), (-3, -2), (-2, -2), (-2, -3))
                im.putpixel((6 + x, 6 - y), tuple(bytes.fromhex(f['mondschatten' if schatten else 'mond'][1:])) + (255,))
    return im


def strahlen():
    """Lichtstrahlen beim Aufblühen, 96 x 80 Blöcke, der Mittelpunkt liegt unten in der Mitte."""
    im = Image.new('RGBA', (96, 80), (0, 0, 0, 0))
    for r in range(1, 12):
        a = r * math.pi / 12
        for d in range(22, 100):
            b = 1 if d < 38 else 2 if d < 60 else 3
            x0, y0 = int(48 + d * math.cos(a)) - b // 2, int(d * math.sin(a)) - b // 2
            for x in range(x0, x0 + b):
                for y in range(y0, y0 + b):
                    if 0 <= x < 96 and 0 <= y < 80:
                        im.putpixel((x, 79 - y), (255, 226, 154, max(0, 120 - d * 8 // 5)))
    return im


TUETEN = {'sonne': ('#3d5c74', '#54788f'), 'tulpe': ('#ddd2bb', '#efe7d6'), 'glocke': ('#8f6f3f', '#b98f52'), 'marge': ('#8a4a40', '#a9604f'), 'rose': ('#d3cbb9', '#ece5d5')}


def tuete(name, offen):
    """Samenpäckchen, 20 x 28 Blöcke. Offen fehlt oben der Streifen."""
    im = Image.new('RGBA', (20, 28), (0, 0, 0, 0))

    def p(x, y, c):
        im.putpixel((x, y), tuple(bytes.fromhex(c[1:])) + (255,))
    grund, hell = TUETEN[name]
    for y in range(4 if offen else 0, 28):
        for x in range(20):
            if y == 27 and x in (0, 19):
                continue
            if offen and y == 4 and x % 3 == 1:
                continue
            c = grund
            if y < 4:
                c = hell if (x + y) % 2 else grund
            elif y == 4 or x == 0:
                c = hell
            elif x == 19 or y == 27:
                c = '#%02x%02x%02x' % tuple(v * 3 // 4 for v in bytes.fromhex(grund[1:]))
            p(x, y, c)
    for y in range(8, 21):   # Bild in einem dunklen Fenster
        for x in range(3, 17):
            if (x in (3, 16)) and (y in (8, 20)):
                continue
            p(x, y, '#22342f')
    kopf = BLUETEN[name][2]
    x0, y0 = 10 - len(kopf[0]) // 2, 9 + (9 - len(kopf)) // 2
    for y in range(y0 + len(kopf), 21):
        p(10, y, GARTEN['g'])
    for y, z in enumerate(kopf):
        for x, c in enumerate(z):
            if c != '.':
                p(x0 + x, y0 + y, GARTEN[c])
    p(8, 19, GARTEN['G']), p(9, 20, GARTEN['G'])
    for x in range(5, 15):   # angedeutete Schrift
        if x not in (8, 12):
            p(x, 23, '#%02x%02x%02x' % tuple(v // 2 for v in bytes.fromhex(grund[1:])))
    return im


def sichern(im, name, k):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(ZIEL / f'{name}.png', optimize=True)


if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    sichern(land(ABEND), 'abend', 15)
    sichern(land(WARM), 'warm', 15)
    sichern(mond(ABEND), 'mond', 15)
    sichern(mond(WARM), 'mond-warm', 15)
    sichern(strahlen(), 'strahlen', 15)
    for n in TUETEN:
        sichern(tuete(n, False), f'tuete-{n}', 12)
        sichern(tuete(n, True), f'tuete-{n}-offen', 12)
