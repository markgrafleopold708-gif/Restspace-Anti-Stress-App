"""Erzeugt alle Kiesel-Posen und das App-Symbol. Aufruf: python3 kiesel.py
Koerper: Raster 12 x 12. Gesicht und Buch: halbe Bloecke (24er-Raster)."""
from pathlib import Path
from PIL import Image
OUT = Path(__file__).parent
C = {'H': (143,)*3, 'M': (115,)*3, 'D': (84,)*3, 'K': (0x12, 0x17, 0x1F)}
BG = C['K']
BODY = """....HHHH....
..HHMMMMHH..
.HMMHMMMMMH.
.MMMMMMMMMM.
MMMMMMMMMMMM
MMMMMMMMMMMM
MMMMMMMMMMMM
DMMMMMMMMHMD
.DDMMMMMMDD.
...DDDDDD...""".split('\n')
SIZE = 28  # Leinwand in halben Bloecken


def sprite(face, legs='normal', dy=0, wide=False, flat=False, short=False, book=False):
    b = list(BODY)
    if wide:
        b = [r[:5] + r[5] + r[5:] for r in b]
        b.insert(5, b[5])
    if flat:
        b.pop(3)
    L, R, fl, fr = {'normal': (3, 8, (2, 3), (8, 9)), 'eng': (4, 7, (3, 4), (7, 8)),
                    'breit': (2, 9, (1, 2), (9, 10))}[legs]
    if wide:
        R, fr = R + 1, tuple(x + 1 for x in fr)
    w = len(b[0])
    rows = [list(r) for r in b]
    if legs == 'breit':
        rows[-1] = list('..DDDDDDDD..')
    if not short:
        rows.append(['D' if x in (L, R) else '.' for x in range(w)])
    rows.append(['M' if x in fl + fr else '.' for x in range(w)])
    im = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    ox, oy = (SIZE - 2 * w) // 2, SIZE - 1 - 2 * len(rows)

    def put(x, y, c):
        im.putpixel((ox + x, oy + y), C[c] + (255,))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.':
                for i in range(4):
                    put(2 * x + i % 2, 2 * y + i // 2, c)
    shift = 1 if wide else 0
    for x, y, c in face:
        put(x + shift, y + dy, c)
    if book:
        for x in range(6, 18):  # geschlossenes Notizbuch mit Ruecken und Etikett
            for y in range(11, 19):
                edge = x in (6, 17) or y in (11, 18)
                put(x, y, 'K' if edge else 'D' if x == 8 or (11 <= x <= 14 and y == 13) else 'H')
        for x in (6, 7, 16, 17):  # Haende
            for y in (15, 16):
                put(x, y, 'M')
    return im


def both(pts):  # linkes Auge angeben, rechtes wird an der Koerpermitte gespiegelt
    return [(x + 2, y, c) for x, y, c in pts] + [(21 - x, y, c) for x, y, c in pts]


def rect(x0, x1, y0, y1, c='K'):
    return [(x, y, c) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]


def dots(*p, c='K'):
    return [(x, y, c) for x, y in p]


zu = both(dots((3, 9), (4, 10), (5, 10), (6, 9)))
POSEN = {
    'neutral': sprite(both(rect(4, 5, 8, 11))),
    'blinzeln': sprite(both(rect(3, 6, 10, 10))),
    'nervoes': sprite(both(rect(4, 5, 9, 10) + dots((2, 7), (3, 7), (4, 6), (5, 6))), 'eng'),
    'wuetend': sprite(both(rect(4, 5, 9, 11) + dots((2, 6), (3, 6), (3, 7), (4, 7), (5, 7), (5, 8), (6, 8), (7, 8))), 'breit'),
    'niedergeschlagen': sprite(both(rect(4, 5, 11, 13) + dots((2, 10), (3, 9), (4, 9), (5, 8), (6, 8))), short=True),
    'schlaflos': sprite(both(rect(3, 6, 9, 9) + rect(4, 5, 10, 11) + rect(3, 6, 13, 13, 'D'))),
    'panisch': sprite(both(rect(3, 6, 8, 11) + dots((4, 9), c='H') + dots((3, 6), (4, 5), (5, 5))), 'eng'),
    'einatmen': sprite(both(rect(4, 5, 8, 11) + rect(1, 3, 14, 15, 'H')) + rect(19, 20, 16, 17, 'M') + dots((10, 13), (13, 13)), wide=True),
    'ausatmen': sprite(zu + rect(10, 13, 14, 16) + dots((10, 14), (13, 14), (10, 16), (13, 16), c='M'), wide=True),
    'geschafft': sprite(both(dots((3, 10), (4, 9), (5, 9), (6, 10)))),
    'journal': sprite(both(rect(4, 5, 6, 9)), book=True),
}

LIEGEND = """...HHHHHHHH...
.HHMMMMMMMMHH.
HMMHMMMMMMMMMH
MMMMMMMMMMMMMM
MMMMMMMMMMMMMM
DMMMMMMMMMMHMD
.DDDDDDDDDDDD.""".split('\n')


def auf_schrift(b, face, vorne):
    """Pose fuer den Schriftzug. Die unterste Koerperreihe endet in Zeile 24, `vorne` haengt darueber."""
    im = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    ox, oy = SIZE // 2 - len(b[0]), 24 - 2 * len(b)
    for y, r in enumerate(b):
        for x, c in enumerate(r):
            if c != '.':
                im.paste(C[c] + (255,), (ox + 2 * x, oy + 2 * y, ox + 2 * x + 2, oy + 2 * y + 2))
    for x, y, c in face + vorne:
        for px in (x, SIZE - 1 - x):
            im.putpixel((px, y), C[c] + (255,))
    return im


POSEN['springt'] = sprite(both(rect(4, 5, 8, 11)), 'breit')  # Arme hoch, Beine breit
for ax, ay, ac in rect(0, 1, 5, 11, 'M') + rect(0, 1, 3, 4, 'H'):
    for px in (ax, SIZE - 1 - ax):
        POSEN['springt'].putpixel((px, ay), C[ac] + (255,))
POSEN['sitzt'] = auf_schrift(BODY, rect(8, 9, 12, 15), rect(8, 9, 24, 24, 'D') + rect(7, 9, 25, 26, 'M'))
POSEN['liegt'] = auf_schrift(LIEGEND, dots((8, 18), (9, 19), (10, 19), (11, 18)), rect(5, 7, 23, 25, 'H'))

if __name__ == '__main__':
    for n, im in POSEN.items():
        im.resize((SIZE * 20,) * 2, Image.NEAREST).save(OUT / f'{n}.png')
    icon = Image.new('RGB', (1024, 1024), BG)
    s = POSEN['neutral'].crop(POSEN['neutral'].getbbox()).resize((672, 672), Image.NEAREST)
    icon.paste(s, (176, 176), s)
    icon.save(OUT / 'app-symbol.png')
    sheet = Image.new('RGB', (7 * 300, 2 * 320), BG)
    tiles = [im.resize((280, 280), Image.NEAREST) for im in POSEN.values()]
    for i, t in enumerate(tiles):
        sheet.paste(t, (10 + i % 7 * 300, 20 + i // 7 * 320), t)
    sheet.save(OUT / 'uebersicht.png')

    for n, im in POSEN.items():  # Umriss muss frontal, also spiegelgleich sein
        a = im.getchannel('A')
        assert a.tobytes() == a.transpose(Image.FLIP_LEFT_RIGHT).tobytes(), n
