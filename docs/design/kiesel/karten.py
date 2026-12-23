"""Zeichnet für jede Übungskarte einen eigenen Kiesel. Aufruf: python3 karten.py
Leinwand 40 x 36 halbe Blöcke, gleicher Maßstab wie in kiesel.py. Kiesel steht in der Mitte."""
from pathlib import Path
from PIL import Image
from kiesel import sprite, both, rect, dots, LIEGEND, C as GRAU

W, H = 40, 36
ZIEL = Path(__file__).parents[3] / 'assets' / 'kiesel' / 'karten'
F = {**{k: '#%02x%02x%02x' % v for k, v in GRAU.items()},
     'W': '#ece8df', 'w': '#c9c4b8',                       # hell
     'h': '#b2b2ae',                                       # Hände vor dem Körper
     'g': '#5b7a68', 'G': '#8fb39d',                       # grün
     'r': '#8a5a49', 'R': '#c98a6f',                       # rotbraun
     'b': '#5d7d99', 'B': '#93b4d1',                       # blau
     'u': '#2b3d4e', 'k': '#141e27',                       # Häuser bei Nacht
     'v': '#6d6390', 'V': '#9a8fc0', 'n': '#352f47',       # lila
     'Y': '#d9b566', 'y': '#a8823f', 'P': '#b98484'}       # gelb, Backen

GRAU.update({k: tuple(bytes.fromhex(v[1:])) for k, v in F.items() if k not in GRAU})  # auch Gesichter dürfen Farbe haben


class Bild:
    def __init__(self):
        self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    def p(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.im.putpixel((x, y), (0, 0, 0, 0) if c == '_' else tuple(bytes.fromhex(F[c][1:])) + (255,))
        return self

    def r(self, x0, y0, x1, y1, c):
        for x in range(min(x0, x1), max(x0, x1) + 1):
            for y in range(min(y0, y1), max(y0, y1) + 1):
                self.p(x, y, c)
        return self

    def art(self, x, y, text, spiegel=False):
        rows = text.strip('\n').split('\n')
        w = max(map(len, rows))
        for j, row in enumerate(rows):
            for i, c in enumerate(row):
                if c not in '. ':
                    self.p(x + (w - 1 - i if spiegel else i), y + j, c)
        return self

    def kiesel(self, face=(), dx=0, dy=0, **k):
        s = sprite(list(face), **k)
        self.im.alpha_composite(s, (max(0, 6 + dx), max(0, 8 + dy)), (max(0, -6 - dx), max(0, -8 - dy)))
        return self

    def liegt(self, x, y):
        for j, row in enumerate(LIEGEND):
            for i, c in enumerate(row):
                if c != '.':
                    self.r(x + 2 * i, y + 2 * j, x + 2 * i + 1, y + 2 * j + 1, c)
        return self


# Gesichter
AUF = both(rect(4, 5, 8, 11))
ZU = both(dots((3, 9), (4, 10), (5, 10), (6, 9)))
FROH = both(dots((3, 10), (4, 9), (5, 9), (6, 10)))
STRICH = both(rect(3, 6, 10, 10))
MUEDE = both(rect(3, 6, 9, 9) + rect(4, 5, 10, 11))
BACKEN = both(rect(1, 3, 13, 14, 'P'))
LACHT = dots((10, 14), (11, 15), (12, 15), (13, 14))
MUND = rect(11, 12, 14, 14)
OFFEN = rect(10, 13, 13, 16)


def blick(dx, dy=0):
    """Augen schauen zur Seite, nach oben oder unten."""
    return [(x + dx, y + dy, c) for x, y, c in AUF]


NOTE = """
.WWWW
.W..W
.W..W
WW.WW
WW.WW
"""
ACHTEL = """
.WW
.W.
WW.
WW.
"""
HERZ = """
.RR.RR.
RRRRRRR
RRRRRRR
.RRRRR.
..RRR..
...R...
"""
# Hand mit vier Fingern, D trennt sie vom Körper
HAND = """
DHHHHD
DHHHHD
.DDDD.
"""
FAUST = """
.HHHH.
HHHHHH
HDHDHD
HHHHHH
.DDDD.
"""
MOND = """
..WWW
.WW..
WW...
WW...
WW...
.WW..
..WWW
"""
ZIFFERN = {'0': 'xxx x.x x.x x.x xxx', '1': '.x. xx. .x. .x. xxx', '2': 'xxx ..x xxx x.. xxx', '3': 'xxx ..x xxx ..x xxx',
           '6': 'xxx x.. xxx x.x xxx', '8': 'xxx x.x xxx x.x xxx', '9': 'xxx x.x xxx ..x xxx'}


def zahl(b, x, y, text, c):
    for z in text:
        b.art(x, y, ZIFFERN[z].replace(' ', '\n').replace('x', c))
        x += 4


def note(b, x, y, c='W', kurz=False):
    b.art(x, y, (ACHTEL if kurz else NOTE).replace('W', c))


def sonne(b, x, y, c='Y'):
    b.art(x, y, """
....c....
.c.....c.
...ccc...
..ccccc..
c.ccccc.c
..ccccc..
...ccc...
.c.....c.
....c....
""".replace('c', c))


def bett(b, kissen_links=True, y=24):
    """Bett von der Seite: Kopfteil links, Matratze, Beine."""
    b.r(0, y - 7, 1, 34, 'v').r(38, y + 1, 39, 34, 'v').r(2, y + 6, 37, y + 8, 'v')
    b.r(2, y + 3, 37, y + 5, 'w')


def ausatmen():
    b = Bild().kiesel(ZU + rect(10, 13, 14, 16) + dots((10, 14), (13, 14), (10, 16), (13, 16), c='M'), wide=True)
    for x, y, c in [(15, 25, 'W'), (13, 26, 'W'), (11, 26, 'W'), (9, 25, 'W'), (6, 24, 'W'), (4, 23, 'W'), (2, 23, 'w'), (0, 22, 'D'),
                    (12, 29, 'W'), (9, 30, 'W'), (6, 30, 'w'), (3, 29, 'w'), (1, 28, 'D')]:
        b.p(x, y, c).p(x + 1, y, c).p(39 - x, y, c).p(38 - x, y, c)
    return b


def tiere():
    b = Bild().kiesel(blick(0, -2) + LACHT)
    b.art(17, 4, """
..GGG...
.GGKGYY.
gGGGG...
gGGGGG..
.GGGGgg.
..Y.Y...
""")
    b.art(0, 28, """
W.W.....
.W.RRR..
WKRrrrR.
WWRrRrR.
WWRrrRR.
.WWWWWWW
""")
    b.art(33, 28, """
.K...K.
GKG.GKG
GGGGGGG
GKKKKKG
GGGGGGG
GG...GG
""")
    return b


def farbe():
    b = Bild()
    for x, y in [(1, 6), (7, 2), (28, 1), (35, 8), (1, 20)]:
        b.r(x, y, x + 3, y + 3, 'G').r(x, y + 3, x + 3, y + 3, 'g')
    b.kiesel(rect(6, 7, 8, 11) + LACHT)
    b.art(21, 15, """
...YYYYY...
..YWWWWWY..
.YWWKKKWWY.
YWWWKKKWWWY
YWWWKHKWWWY
YWWWKKKWWWY
.YWWKKKWWY.
..YWWWWWY..
...YYYYYYY.
........YYY
.........YYY
..........YYY
..........HHH
.........DHHH
""")
    return b


def blick_weit():
    b = Bild().kiesel(rect(3, 4, 8, 11) + rect(19, 20, 8, 11) + MUND)
    b.art(0, 18, """
...g...
..gGg..
.gGGGg.
..gGg..
.gGGGg.
gGGGGGg
...r...
...r...
""")
    b.art(33, 19, """
...R...
..RRR..
.RRRRR.
RRRRRRR
.WWWWW.
.WYWrW.
.WWWrW.
""")
    for x in (9, 7):
        b.p(x, 9, 'W').p(39 - x, 9, 'W')
    b.r(5, 9, 11, 9, 'W').r(28, 9, 34, 9, 'W')
    b.p(6, 8, 'W').p(6, 10, 'W').p(33, 8, 'W').p(33, 10, 'W').p(7, 7, 'W').p(7, 11, 'W').p(32, 7, 'W').p(32, 11, 'W')
    return b


def faeuste():
    b = Bild().kiesel(both(dots((3, 8), (4, 9), (5, 10), (4, 11), (3, 12))) + rect(10, 13, 15, 15))
    for s in (0, 1):
        b.art(2 if not s else 32, 20, FAUST, bool(s))
        for x, y in [(4, 17), (4, 16), (1, 18), (0, 17), (7, 17), (8, 16)]:
            b.p(39 - x if s else x, y, 'W')
    return b


def schmetterling():
    b = Bild().kiesel(both(dots((3, 8), (4, 7), (5, 7), (6, 8))) + rect(10, 13, 11, 11) + dots((9, 10), (14, 10)))
    for s in (0, 1):   # gekreuzte Arme, die Hände liegen auf den Schultern gegenüber
        b.art(12 if not s else 17, 22, """
hhh........
hhhh.......
hhhhD......
DhhHHD.....
.DDHHHHD...
...DHHHHD..
....DDHHHMM
......DDDMM
""", bool(s))
    b.r(8, 28, 11, 29, 'M').r(28, 28, 31, 29, 'M')
    b.art(14, 3, """
.GG......GG.
GGGG.K..GGGG
GWWGG.KGGWWG
GGWGGKKGGWGG
.GGGGKKGGGG.
..ggGKKGgg..
.gGg.KK.gGg.
.gg......gg.
""")
    return b


def summen():
    b = Bild().kiesel(ZU + rect(10, 13, 14, 14) + dots((9, 13), (14, 13)))
    b.art(17, 27, HAND.replace('H', 'h'))
    note(b, 1, 13), note(b, 34, 8), note(b, 5, 5, 'G', True), note(b, 36, 17, 'G', True)
    for s in (0, 1):
        for x, y in [(6, 24), (5, 25), (6, 26), (5, 27), (3, 23), (2, 24), (3, 25), (2, 26), (3, 27), (2, 28)]:
            b.p(39 - x if s else x, y, 'W')
    return b


def schuh():
    b = Bild().kiesel(blick(1, 3) + dots((11, 15), (12, 15), (13, 14)), dy=-3)
    for x in (7, 22):   # große Schuhe
        b.art(x, 28, """
....GGGG...
....GWWGG..
...GGWGGGG.
.GGGGGWGGGG
GGGGGGGGGGG
WWWWWWWWWWW
""", x == 7)
    b.art(33, 20, """
.W.....
W.W.W..
WWW.WW.
W.W.W.W
W.W.WW.
""")
    b.p(33, 26, 'W').p(32, 27, 'W')
    return b


def fingertango():
    b = Bild().kiesel(FROH + LACHT)
    hand = """
..H..H....
H.H..H.H..
H.HH.HHH..
HH.H.HHH..
.HHHHHH.HH
.HHHHHHHHH
.HHHHHHHH.
..HHHHHD..
..DDDDD...
"""
    b.art(0, 17, hand, True).art(30, 17, hand)
    for x, y in [(12, 14), (0, 13), (3, 12), (6, 13)]:
        if x < 9:
            b.r(x, y, x, y + 1, 'W').r(39 - x, y, 39 - x, y + 1, 'W')
    return b


def ohren():
    b = Bild().kiesel(ZU + LACHT)
    ohr = """
..HHHH
.HMMMH
HMDDMM
HMDMMM
HMDMMM
HMMDMM
.HMMMM
.HHHM.
..HH..
"""
    b.art(3, 15, ohr).art(31, 15, ohr, True)
    for s in (0, 1):
        b.art(0 if not s else 34, 21, """
.hhh..
hhhhhh
hhhDDD
hhhhh.
.DDD..
""", bool(s))
        for x, y in [(1, 13), (1, 14), (2, 11), (3, 10), (1, 17), (1, 18)]:
            b.p(39 - x if s else x, y, 'G')
    return b


def fingerbruecke():
    b = Bild().kiesel(blick(0, -2) + LACHT)
    for s in (0, 1):   # die Arme bilden eine Brücke, oben treffen sich die Fingerkuppen
        b.art(3 if not s else 20, 1, """
................h
...........hh..hh
..........hhh.hh.
.........hhh.hh.h
........hhhhhh.hh
.......hhhhhh.hh.
.....MMhhhhhhhh..
....MMMMhhhhh....
...MMMMM.DD......
..MMMMD..........
..MMMD...........
.MMMD............
.MMM.............
.MMM.............
.MMM.............
.MMM.............
.MMMM............
.MMMM............
..MMMM...........
..MMMMMM.........
...DMMMM.........
....DDDD.........
""", bool(s))
    b.r(19, 0, 20, 0, 'G').p(17, 0, 'G').p(22, 0, 'G')
    return b


def laufen(b, dx, dy=0, weit=True):
    """Beine im Schritt nach rechts, ersetzt die stehenden Beine."""
    o = 8 + dx
    b.r(0, 31 + dy, W - 1, H - 1, '_')
    if weit:
        b.r(o + 5, 31 + dy, o + 6, 32 + dy, 'D').r(o + 3, 33 + dy, o + 4, 33 + dy, 'D').r(o, 32 + dy, o + 2, 34 + dy, 'M')
        b.r(o + 17, 31 + dy, o + 18, 32 + dy, 'D').r(o + 18, 33 + dy, o + 23, 34 + dy, 'M').r(o + 23, 32 + dy, o + 23, 32 + dy, 'M')
    else:
        b.r(o + 7, 31 + dy, o + 8, 32 + dy, 'D').r(o + 6, 33 + dy, o + 10, 34 + dy, 'M')
        b.r(o + 15, 31 + dy, o + 16, 32 + dy, 'D').r(o + 15, 33 + dy, o + 19, 34 + dy, 'M')
    return b


def gehen():
    b = laufen(Bild().kiesel(blick(2) + dots((12, 14), (13, 15), (14, 15), (15, 14)), dx=3), 3)
    b.art(33, 22, """
.....HH
..MMHHH
MMMMMH.
MMM....
""")
    b.art(5, 24, """
...MMM
.MMMMM
HHMM..
HHH...
.H....
""")
    b.r(0, 16, 6, 16, 'W').r(3, 20, 7, 20, 'W').r(0, 30, 5, 30, 'W')
    b.r(5, 33, 6, 34, 'G').p(3, 32, 'G').p(2, 34, 'G')
    return b


def schuetteln():
    b = Bild().kiesel(both(dots((3, 8), (4, 9), (5, 10), (4, 11), (3, 12))) + OFFEN, legs='breit')
    for s in (0, 1):
        b.art(2 if not s else 32, 14, """
HH....
HHH...
.MMM..
..MM..
.MMM..
.MM...
.MMMM.
...MMM
""", bool(s))
        for x, y in [(0, 9), (1, 10), (0, 11), (1, 12), (5, 9), (6, 10), (5, 11), (6, 12), (3, 26), (4, 27), (3, 28), (4, 29), (1, 27), (2, 28), (1, 29), (2, 30), (7, 31), (6, 32), (7, 33)]:
            b.p(39 - x if s else x, y, 'W')
    return b


def wand():
    b = Bild()
    b.r(32, 2, 39, 34, 'w')
    for i, y in enumerate(range(2, 35, 4)):
        b.r(32, y, 39, y + 2, 'r')
        for x in ((35,) if i % 2 else (32, 39)):
            b.r(x, y, x, y + 2, 'w')
    b.kiesel(both(dots((4, 8), (5, 9), (6, 10), (5, 11), (4, 12))) + rect(12, 16, 15, 15), dx=-5)
    b.r(3, 31, 26, 35, '_')
    b.r(7, 31, 8, 32, 'D').r(4, 33, 7, 34, 'M').r(18, 31, 19, 32, 'D').r(18, 33, 22, 34, 'M')
    for y in (18, 24):
        b.r(24, y, 29, y + 2, 'M').r(25, y + 2, 29, y + 2, 'D').r(29, y - 1, 31, y + 3, 'H')
        b.p(29, y - 1, 'D').p(29, y + 3, 'D')
    b.r(29, 12, 29, 14, 'W').r(27, 14, 27, 15, 'W').p(1, 14, 'W').p(0, 16, 'W').p(2, 12, 'W')
    return b


def loewe():
    b = Bild()
    b.art(3, 7, """
..........yy..YYYYYY..yy..........
.....yy..YYYYYYYYYYYYYYYY..yy.....
....YYYYYYYYYYYYYYYYYYYYYYYYYY....
..yYYYYYYYYYYYYYYYYYYYYYYYYYYYYy..
..YYYYYYYYYYYYYYYYYYYYYYYYYYYYYY..
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
yYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYy
yYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYy
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY
yYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYy
yYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYy
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.
yYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYy
..YYYYYYYYYYYYYYYYYYYYYYYYYYYYYY..
..yYYYYYYYYYYYYYYYYYYYYYYYYYYYYy..
...yYYYYYYYYYYYYYYYYYYYYYYYYYYy...
....yy.YYYYYYYYYYYYYYYYYYYY.yy....
.......yy..yYYYYYYYYYYy..yy.......
""")
    b.kiesel(both(rect(4, 5, 7, 9)) + rect(8, 15, 12, 17) + rect(10, 13, 16, 17, 'P') + dots((8, 12), (15, 12), c='W') + dots((8, 13), (15, 13), c='W') + rect(11, 12, 10, 10))
    b.art(33, 29, """
...g..
.YYYY.
YYWYYY
YYYYYY
.YYYY.
""")
    return b


def trommel():
    b = Bild().kiesel(FROH + LACHT)
    for s in (0, 1):
        b.art(5 if not s else 28, 23, """
.MMDDDD
MMDHHHH
MMMHHHH
.MMHHHH
...DDDD
""", bool(s))
        for x, y in [(12, 20), (13, 19), (5, 19), (4, 18), (3, 21), (2, 21), (1, 21), (4, 30), (3, 31), (2, 32), (7, 31), (7, 32)]:
            if x < 9:
                b.p(39 - x if s else x, y, 'W')
    b.r(8, 5, 9, 7, 'G').r(14, 3, 15, 7, 'G').r(19, 1, 20, 7, 'G').r(24, 3, 25, 7, 'G').r(30, 5, 31, 7, 'G')
    return b


def apfelernte():
    b = Bild()
    b.r(22, 0, 39, 1, 'r').r(30, 2, 39, 2, 'r')
    b.art(23, 2, "gGG\n.gG").art(28, 2, "GG.\nGg.").art(37, 3, "gG\nGG\n.G")
    b.kiesel(blick(2, -2) + [(x + 2, y, c) for x, y, c in LACHT], dx=-2)
    b.r(30, 19, 32, 22, 'M').r(32, 13, 34, 20, 'M').r(32, 10, 36, 12, 'H').p(32, 13, 'H').p(36, 9, 'H').p(32, 9, 'H')
    apfel = "..g..\n.RRR.\nRWRRR\nRRRRR\n.RRR."
    b.art(32, 4, apfel).art(25, 4, apfel)
    b.art(0, 24, """
..RR..RR..
.RWRRRWRR.
RRRRRRRRRR
yYyYyYyYyY
YyYyYyYyYy
yYyYyYyYyY
YyYyYyYyYy
yYyYyYyYyY
YyYyYyYyYy
.YyYyYyYy.
.yYyYyYyY.
""")
    return b


def wut():
    b = Bild().kiesel(both(dots((3, 6), (4, 7), (5, 7), (6, 8))) + blick(1, 1) + rect(10, 13, 15, 15), dx=-7)
    b.r(24, 17, 26, 20, 'M').r(25, 12, 27, 18, 'M').r(25, 9, 29, 12, 'H')
    b.art(30, 2, '''
..WWw..
.WWwWWw
WWwWWwW
WwWWwWW
wWWwWWy
.wWWwy.
..yyy..
'''.replace('y', 'D'))
    b.p(28, 7, 'W').p(27, 5, 'W').p(38, 11, 'W').p(38, 13, 'W').p(37, 15, 'W')
    b.r(27, 19, 39, 20, 'R')
    for i in range(14):
        e = i // 5
        b.r(28 + e, 21 + i, 38 - e, 21 + i, 'r' if i % 4 == 3 else 'R')
    for x in (30, 33, 36):
        b.r(x, 21, x, 34, 'r')
    return b


def zaehlen():
    b = Bild().kiesel(blick(-1, -2) + MUND)
    zahl(b, 2, 3, '100', 'W'), zahl(b, 17, 3, '93', 'R'), zahl(b, 28, 3, '86', 'r')
    b.r(14, 8, 15, 8, 'R').r(25, 8, 26, 8, 'r')
    b.r(36, 7, 36, 7, 'r').r(38, 7, 38, 7, 'r')
    return b


def zehnjahre():
    b = Bild().kiesel(both(rect(4, 5, 10, 12)))
    b.r(12, 18, 17, 19, 'W').r(22, 18, 27, 19, 'W').p(11, 20, 'W').p(28, 20, 'W')
    b.art(11, 24, """
...WWWWW..WWWWW...
.WWWWWWWWWWWWWWWW.
WWWWWWWKKKKWWWWWWW
WWWWWWWWWWWWWWWWWW
.WWWwWWWWWWWWwWWW.
..WWWwWWWWWWwWWW..
...WWWWWwWWWWWW...
....WWWWwWWWWW....
.....WWWWWWWW.....
.......WWWW.......
""")
    b.r(35, 20, 36, 34, 'R').r(33, 18, 36, 19, 'R').r(32, 19, 32, 20, 'R').r(32, 24, 37, 26, 'H').r(32, 27, 37, 27, 'D')
    return b


def schultern():
    b = Bild().kiesel(ZU + MUND)
    for s in (0, 1):
        b.art(4 if not s else 29, 18, """
..HHHH.
.HHHMMM
HHMMMMM
HMMMMMM
MMMDMMM
MMMD...
MMMD...
MMMD...
HHHD...
HHH....
""", bool(s))
        x0 = 1
        for x, y in [(2, 3), (2, 4), (2, 5), (2, 6), (2, 7), (2, 8), (2, 9), (2, 10), (0, 9), (1, 10), (3, 10), (4, 9), (2, 11)]:
            b.p(39 - x if s else x, y + 1, 'W')
    return b


def tisch():
    b = Bild().kiesel(FROH + LACHT, dy=-5)
    b.r(1, 27, 38, 28, 'R').r(1, 29, 38, 30, 'r').r(3, 31, 5, 34, 'r').r(34, 31, 36, 34, 'r')
    b.r(5, 21, 7, 25, 'M').r(32, 21, 34, 25, 'M')
    for s in (0, 1):
        b.art(4 if not s else 27, 24, """
.hhhhh...
hhhhhhhhh
hhhhhDDDD
hhhhhhhh.
.DDDDDDD.
""", bool(s))
    return b


def anderehand():
    b = Bild().kiesel(blick(-1, 0) + rect(11, 12, 13, 13), dy=-1)
    b.art(8, 25, """
WWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWKKWWWKWWWWKKWWWWW
WWWWWKWKWKWKWKWKWWWKWWWW
WWWWWKKWWKKWWKKWWKKWKKWW
WWWWWWWWWWWWWWWWWWWWWWWW
WWrrrrrrrrrrrrrrrrrrrrWW
WWWWWWWWWWWWWWWWWWWWWWWW
wwwwwwwwwwwwwwwwwwwwwwww
""")
    b.art(3, 18, """
YY........
YYY.......
.YYY......
..YYY.....
.hhYYY....
hhhhYYYD..
hhhhhYYY..
hhhhhhYYY.
.hhhhD.YYw
..DDD...wK
""")
    b.art(28, 27, "hhh.\nhhhM\nhhhM\nDDD.")
    return b


def muenzturm():
    b = Bild().kiesel(blick(-2) + [(x - 2, y, c) for x, y, c in LACHT], dx=6)
    for i, y in enumerate(range(33, 13, -2)):
        x = 2 + (i * 3 % 4 == 1) - (i % 5 == 3)
        b.r(x, y, x + 7, y, 'Y').r(x, y + 1, x + 7, y + 1, 'y').p(x + 1, y, 'W')
    b.r(10, 16, 15, 18, 'M').r(6, 10, 11, 10, 'Y').r(6, 11, 11, 11, 'y').r(9, 12, 12, 15, 'H').r(9, 16, 12, 16, 'D')
    return b


def runde():
    b = laufen(Bild().kiesel(AUF + LACHT, dx=5), 5, weit=False)
    b.art(10, 24, "..MM\n.MMM\nHHM.\nHH..")
    for x, y, z, c in [(1, 21, '1', 'r'), (5, 16, '2', 'R'), (9, 10, '3', 'W')]:
        zahl(b, x, y, z, c)
    for x, c in [(1, 'r'), (6, 'R'), (11, 'W')]:
        b.r(x, 33 if x == 6 else 34, x + 3, 33 if x == 6 else 34, c)
    return b


def strecken():
    b = Bild().kiesel(FROH + LACHT, legs='breit')
    for s in (0, 1):
        for y in range(3, 20):
            x = 4 + (y > 9) + (y > 14)
            b.r(39 - x if s else x, y, 37 - x if s else x + 2, y, 'M')
        b.art(3 if not s else 32, 0, "H.H.H\nHHHHH\n.HHHH\n.HHH.", bool(s))
        for x, y0, y1 in [(1, 5, 8), (10, 3, 6), (13, 5, 7)]:
            b.r(39 - x if s else x, y0, 39 - x if s else x, y1, 'R')
    return b


def baumeln():
    b = Bild().kiesel([(x + 3, y - 2, c) for x, y, c in FROH + LACHT], dx=-2)
    b.art(28, 21, """
MM.........
MMMM.......
.MMMMMM....
...MMMMhhh.
.....DDhhhh
.......hhh.
""")
    b.art(6, 23, """
MMM..................
MHHHDD...............
DHHHHHHHDDDD.........
.DDHHHHHHHHHHHHhhhh..
...DDDDHHHHHHHHhhhhh.
.......DDDDDDDDhhhhD.
...............DDDD..
""")
    for x, y in [(32, 8), (33, 8), (34, 9), (35, 10), (36, 11), (37, 12), (37, 13), (37, 14), (4, 8), (3, 9), (2, 10), (2, 11), (1, 13), (1, 14), (1, 15)]:
        b.p(x, y, 'R')
    b.r(35, 15, 39, 15, 'R').r(36, 16, 38, 16, 'R').p(37, 17, 'R')
    return b


def lied():
    b = Bild().kiesel(ZU + LACHT)
    b.r(12, 7, 27, 8, 'B').r(9, 9, 12, 10, 'B').r(27, 9, 30, 10, 'B').r(7, 11, 9, 16, 'B').r(30, 11, 32, 16, 'B')
    for s in (0, 1):
        x = 5 if not s else 29
        b.r(x, 16, x + 5, 24, 'B').r(x + (4 if not s else 0), 16, x + (5 if not s else 1), 24, 'b').p(x, 16, '_' if not s else 'b').p(x, 24, '_' if not s else 'b')
        if s:
            b.p(34, 16, '_').p(34, 24, '_')
    note(b, 0, 6), note(b, 35, 4), note(b, 36, 12, 'B', True), note(b, 1, 27, 'B', True)
    return b


def handinhand():
    b = Bild().kiesel(both(dots((3, 9), (4, 8), (5, 8), (6, 9))) + both(rect(1, 3, 11, 12, 'P')) + rect(11, 12, 11, 11))
    b.art(11, 24, """
...DDDDD..DDDDD...
.DDhhhhhDDHHHHHDD.
DhhhhhhhhDHHHHHHHD
DhhhhhDDhhDHHHHHHD
DhhhhhhhDhhDHHHHHD
.DDhhhhhhDDHHHHDD.
...DDDDDDDDDDDD...
""")
    b.art(17, 3, HERZ)
    b.p(13, 6, 'R').p(12, 8, 'R').p(27, 6, 'R').p(28, 8, 'R')
    return b


def darfschwer():
    b = Bild().kiesel(both(rect(4, 5, 9, 11) + dots((3, 7), (4, 6), (5, 6), (6, 5))) + rect(11, 12, 13, 13), short=True)
    b.art(10, 1, """
......BBBBB.........
....BBBBBBBBBBB.....
..BBBBBBBBBBBBBBB...
.BBBBBBBBBBBBBBBBBB.
BBBBBBBBBBBBBBBBBBBB
.bbbbbbbbbbbbbbbbbb.
""")
    for x, y in [(4, 14), (7, 10), (5, 19), (2, 23), (33, 10), (36, 14), (35, 19), (38, 23), (11, 9), (28, 9)]:
        b.r(x, y, x, y + 1, 'B')
    b.art(16, 27, """
.DDDDD....
DhhhhhDD..
DhhhhhhhMM
DhDhDhhhMM
.D.D.DDD..
""")
    return b


def morgenklein():
    b = Bild()
    b.art(27, 22, """
......Y......
.Y....Y....Y.
..Y.......Y..
....YYYYY....
...YYYYYYY...
..YYYYYYYYY..
Y.YYYYYYYYY.Y
.YYYYYYYYYYY.
.YYYYYYYYYYY.
.YYYYYYYYYYY.
bbbbbbbbbbbbb
""")
    b.kiesel(blick(2) + [(x + 2, y, c) for x, y, c in LACHT] + BACKEN, dx=-7)
    b.art(27, 5, """
WWWWWWWWWW
WBBBBBBBBW
WWWWWWWWWW
WWWWRWRWWW
WWWRRRRRWW
WWWRRRRRWW
WWWWRRRWWW
WWWWWRWWWW
WWWWWWWWWW
""")
    return b


def gesicht():
    b = Bild().kiesel(both(dots((3, 9), (4, 8), (5, 8), (6, 9))) + dots((10, 13), (11, 14), (12, 14), (13, 13)) + both(rect(3, 5, 11, 12, 'P')))
    for s in (0, 1):
        b.art(6 if not s else 27, 22, """
..hhhD.
.hhhhhD
hhhhhhD
hhhhhhD
Mhhhhh.
MMhhhD.
MMMDD..
.MM....
""", bool(s))
    b.art(3, 7, HERZ.replace('R', 'P')).p(33, 9, 'P').p(35, 9, 'P').r(32, 10, 36, 10, 'P').r(33, 11, 35, 11, 'P').p(34, 12, 'P')
    return b


def warmehaende():
    b = Bild()
    b.r(34, 6, 36, 34, 'w').r(26, 6, 36, 8, 'w').r(26, 9, 28, 11, 'w').r(32, 3, 38, 4, 'R').r(35, 5, 35, 5, 'w')
    b.kiesel(blick(-1, 0) + dots((9, 13), (10, 14), (11, 14), (12, 13)), dx=-8)
    b.r(26, 12, 28, 21, 'B').r(27, 12, 27, 21, 'W')
    b.art(17, 21, """
......HHHHHHH..
......HDDDHHHH.
MMMHHHHHHDDHHHH
DDDHHHHHHHHHHH.
...DDDDDDDDDD..
""")
    b.r(25, 26, 26, 33, 'B').r(29, 26, 29, 31, 'B').p(23, 28, 'B').p(31, 28, 'B').p(31, 30, 'B').r(21, 34, 33, 34, 'B').r(23, 33, 31, 33, 'B')
    for x in (20, 23, 31):
        for i, y in enumerate((17, 16, 15, 14)):
            if x != 20:
                b.p(x + i % 2, y, 'W')
    return b


def licht():
    b = Bild()
    sonne(b, 29, 1)
    b.r(31, 3, 35, 7, 'Y').r(30, 4, 36, 6, 'Y')
    b.kiesel(LACHT + BACKEN, dx=-3)
    b.r(8, 18, 25, 18, 'K').r(9, 19, 15, 21, 'K').r(18, 19, 24, 21, 'K').r(10, 22, 14, 22, 'K').r(19, 22, 23, 22, 'K')
    b.p(11, 19, 'W').p(10, 20, 'W').p(20, 19, 'W').p(19, 20, 'W')
    b.r(28, 18, 30, 21, 'M').r(30, 14, 32, 19, 'M').r(30, 12, 33, 14, 'H')
    b.art(34, 28, """
..W..
.WYW.
..W..
..G..
.GG..
..GG.
..G..
""")
    return b


def oper():
    b = Bild().kiesel(ZU + rect(9, 14, 12, 17) + rect(10, 13, 16, 17, 'P'))
    b.art(6, 3, """
WW........................WW
WWW......................WWW
WWW......YYYYYYYYYY......WWW
WWWW...YYYYYYYYYYYYYY...WWWW
.WWWWWYYYYYYYYYYYYYYYYWWWWW.
..WWWYYYYYYYYYYYYYYYYYYWWW..
.....YYYYYYYYYYYYYYYYYY.....
....YYYYYYYYYYYYYYYYYYYY....
....yyyyWyyyyWyyyyWyyyyy....
""")
    for s in (0, 1):
        b.art(2 if not s else 31, 21, "HH.....\nHHHMM..\n.HMMMMM\n...MMMM", bool(s))
    note(b, 0, 13), note(b, 35, 13), note(b, 1, 28, 'B', True), note(b, 36, 28, 'B', True)
    return b


def federn():
    b = Bild().kiesel(FROH + LACHT, dy=-6)
    b.r(0, 25, 39, 35, '_')
    b.r(14, 25, 15, 26, 'D').r(11, 27, 15, 28, 'M').r(24, 25, 25, 26, 'D').r(24, 27, 28, 28, 'M')
    b.art(3, 10, "HH....\nHHH...\n.MMM..\n..MMM.\n...MMM").art(31, 18, "MMM...\nMMMMM.\n..MMHH\n....HH")
    b.r(12, 34, 27, 34, 'b').r(15, 33, 24, 33, 'b')
    for x, y in [(13, 30), (13, 31), (26, 30), (26, 31), (19, 30), (20, 30), (19, 31), (20, 31)]:
        b.p(x, y, 'W')
    for x, y in [(1, 32), (2, 30), (3, 29), (4, 28), (5, 28), (6, 29), (7, 30), (8, 32), (31, 32), (32, 30), (33, 29), (34, 28), (35, 28), (36, 29), (37, 30), (38, 32)]:
        b.p(x, y, 'B')
    return b


def im_bett(b, x=4, decke=True):
    """Kiesel liegt frontal im Bett, die Decke reicht ihm bis zum Kinn."""
    b.r(1, 13, 38, 34, 'v').r(3, 15, 36, 30, 'n').r(5, 17, 34, 29, 'w').r(6, 18, 33, 28, 'W')
    b.liegt(6, 15)
    if decke:
        b.r(1, 26, 38, 32, 'V').r(1, 25, 38, 26, 'W')
        for i, px in enumerate(range(4, 38, 6)):
            b.r(px, 29 + i % 2, px + 1, 30 + i % 2, 'v')
    return b


def wach():
    b = im_bett(Bild())
    b.r(14, 19, 15, 22, 'K').r(24, 19, 25, 22, 'K')
    b.art(33, 1, MOND)
    for x, y in [(5, 4), (15, 2), (24, 7)]:
        b.p(x, y, 'W').p(x - 1, y + 1, 'W').p(x, y + 1, 'W').p(x + 1, y + 1, 'W').p(x, y + 2, 'W')
    b.p(10, 8, 'w').p(20, 5, 'w').p(29, 3, 'w')
    return b


def geraeusch():
    b = Bild().kiesel(STRICH + MUND, dx=-3)
    b.art(26, 12, """
..HHHHHH.
.HMMMMMHH
HMMDDDMMH
MMDDMMDMH
MMDMMMDMH
MMDMMDDMH
MMMDMMMHH
MMMDDMMH.
.MMMMHH..
""")
    b.art(27, 20, "...hhh\n..hhhh\n.Dhhhh\nDhhhh.\nMDhh..\nMMM...")
    for x, y in [(36, 14), (37, 15), (37, 16), (37, 17), (36, 18)]:
        b.p(x, y, 'V')
    b.art(34, 29, """
.WWWW.
WWKWWW
WWKWWW
WWKKKW
WWWWWW
.WWWW.
""")
    b.r(36, 25, 36, 26, 'V').r(38, 26, 38, 26, 'V')
    return b


def augen():
    b = Bild().kiesel(both(dots((3, 8), (4, 9), (5, 9), (6, 8))) + LACHT)
    for x in (11, 21):     # gepunktete Kreise um die Augen
        for i, j in [(3, 0), (4, 0), (6, 1), (7, 3), (7, 4), (6, 6), (4, 7), (3, 7), (1, 6), (0, 4), (0, 3), (1, 1)]:
            b.p(x + i, 16 + j, 'V')
        b.p(x + 6, 1 + 16, 'W').p(x + 7, 19, 'W')
    b.art(33, 2, MOND)
    b.p(6, 5, 'w').p(12, 3, 'w').p(3, 14, 'w').p(24, 4, 'w')
    return b


def kopf():
    b = Bild().kiesel(blick(2, 2) + LACHT, dx=-7)
    b.art(24, 16, """
WWWWWWWWWWWWWW
WVVWWWWWWWWWWW
WVVWKKKKKKKKWW
WWWWWWWWWWWWWW
WVVWWWWWWWWWWW
WVVWKKKKKKWWWW
WWWWWWWWWWWWWW
WVVWWWWWWWWWWW
WVVWKKKKKKKKWW
WWWWWWWWWWWWWW
WVVWWWWWWWWWWW
WVVWKKKKWWWWWW
WWWWWWWWWWWWWW
wwwwwwwwwwwwww
""")
    b.r(20, 26, 25, 28, 'M').r(24, 25, 27, 29, 'H').p(27, 27, 'D')
    for x, y, c in [(15, 7, 'V'), (19, 4, 'V'), (24, 3, 'V'), (29, 6, 'V'), (31, 11, 'V')]:
        b.r(x, y, x + 1, y + 1, c)
    b.p(30, 13, 'V').p(33, 13, 'V').p(31, 14, 'V').p(32, 14, 'V')
    b.art(33, 25, "....Y\n...YY\n..YY.\n.YY..\nwY...\nK....")
    return b


def grille():
    b = im_bett(Bild())
    for x, y in [(14, 21), (15, 20), (16, 20), (17, 21)]:
        b.p(x, y, 'K').p(39 - x, y, 'K')
    for x, y in [(15, 14), (14, 13), (13, 11), (13, 12), (12, 10), (11, 9), (10, 9)]:
        b.p(x, y, 'G').p(39 - x, y, 'G')
    b.r(9, 8, 10, 9, 'G').r(29, 8, 30, 9, 'G')
    b.art(13, 28, """
.HHHH..HHHH.
HHHHH..HHHHH
HHHHHHHHHHHH
.HHHHHHHHHH.
.HHHHDDHHHH.
.DDDD..DDDD.
""")
    for s in (0, 1):
        for x, y in [(10, 28), (9, 29), (10, 30), (9, 31), (7, 29), (6, 30), (7, 31), (6, 32)]:
            b.p(39 - x if s else x, y, 'K')
    note(b, 3, 3, 'W', True), note(b, 34, 2, 'W', True)
    return b


def falschherum():
    b = Bild()
    b.r(0, 8, 2, 34, 'v').r(37, 22, 39, 34, 'v').r(3, 29, 36, 32, 'v').r(3, 26, 36, 28, 'w')
    b.art(3, 19, ".WWWWWWW.\nWWWWWWWWW\nWWWWWWWWW\nWWWWWWWWW\nWWWWWWWWW\nWWWWWWWWW\nwwwwwwwww")
    b.liegt(12, 13)
    b.r(12, 13, 19, 26, '_').r(9, 18, 27, 27, 'V').r(11, 17, 26, 17, 'V').r(26, 17, 27, 27, 'W')
    for x, y in [(13, 20), (18, 23), (22, 19), (14, 25), (23, 25)]:
        b.r(x, y, x + 1, y + 1, 'v')
    b.r(4, 15, 6, 18, 'H').r(8, 16, 10, 19, 'H').r(4, 18, 11, 19, 'D').r(5, 19, 9, 19, 'D')
    for x in (29, 34):
        b.p(x, 20, 'K').p(x + 1, 19, 'K').p(x + 2, 19, 'K').p(x + 3, 20, 'K')
    b.r(32, 23, 33, 23, 'K')
    for x, y in [(12, 8), (13, 7), (14, 6), (16, 5), (18, 5), (20, 5), (22, 5), (24, 6), (25, 7), (26, 8)]:
        b.p(x, y, 'W')
    b.r(24, 9, 28, 9, 'W').r(25, 10, 27, 10, 'W').p(26, 11, 'W')
    return b


def stirn():
    b = Bild().kiesel(both(dots((3, 10), (4, 11), (5, 11), (6, 10))) + dots((10, 15), (11, 16), (12, 16), (13, 15)))
    b.r(30, 20, 33, 23, 'M').r(32, 12, 34, 22, 'M').r(26, 9, 33, 12, 'M').r(27, 12, 31, 12, 'D')
    b.art(18, 6, """
..DDDDDD.
.DhhhhhhD
DhhhhhhhD
DhhhhhhhD
DhhDhhhhD
DhhDDDDD.
DhhD.....
DhhD.....
DhhD.....
DhhD.....
DhhD.....
.DD......
""")
    b.p(7, 9, 'V').p(4, 14, 'V').p(10, 5, 'V').p(37, 17, 'V')
    b.art(2, 2, MOND)
    return b


def aufstehen():
    b = Bild()
    b.r(5, 7, 28, 30, 'v').r(7, 5, 26, 6, 'v').r(7, 7, 26, 8, 'V')
    b.kiesel([(x, y, c) for x, y, c in MUEDE] + rect(11, 12, 14, 14), dx=-3, dy=-2)
    b.r(5, 27, 28, 32, 'v').r(5, 27, 28, 27, 'V').r(1, 20, 6, 33, 'v').r(1, 19, 6, 20, 'V').r(27, 20, 32, 33, 'v').r(27, 19, 32, 20, 'V')
    b.r(10, 26, 14, 30, 'H').r(19, 26, 23, 30, 'H').r(10, 30, 14, 30, 'D').r(19, 30, 23, 30, 'D')
    b.r(2, 34, 4, 34, 'n').r(29, 34, 31, 34, 'n')
    b.r(36, 13, 36, 33, 'w').r(34, 34, 38, 34, 'w')
    b.art(33, 6, "..WWW..\n..WWW..\n.WWWWW.\n.WWWWW.\nWWWWWWW\nWWWWWWW")
    b.r(34, 12, 38, 12, 'Y')
    return b


def bett_machen():
    b = Bild().kiesel(FROH + LACHT, dy=-7, dx=3)
    b.r(0, 13, 1, 34, 'v').r(0, 22, 39, 34, 'v')
    b.r(2, 21, 39, 23, 'w')
    b.art(2, 17, ".WWWWWWWW.\nWWWWWWWWWW\nWWWWWWWWWW\nWWWWWWWWWW\nwwwwwwwwww")
    b.r(12, 21, 39, 30, 'V').r(12, 21, 14, 30, 'W')
    for i, (x, y) in enumerate([(18, 24), (24, 27), (30, 24), (36, 27), (18, 29), (30, 29)]):
        b.r(x, y, x + 1, y + 1, 'v')
    b.r(38, 31, 39, 34, 'v').r(2, 31, 37, 32, 'v').r(3, 33, 36, 34, '_')
    b.art(13, 18, "HHHHH\nHDHDH\nHHHHH\nDDDDD").art(28, 18, "HHHHH\nHDHDH\nHHHHH\nDDDDD")
    for x, y in [(5, 9), (36, 6), (7, 3)]:
        b.p(x, y - 1, 'W').p(x, y + 1, 'W').p(x - 1, y, 'W').p(x + 1, y, 'W').p(x, y, 'W').p(x, y - 2, 'W').p(x, y + 2, 'W')
    return b


def sohlen():
    b = Bild().kiesel(blick(0, -1) + rect(9, 14, 13, 13), dy=-2)
    b.r(0, 29, 39, 35, '_')
    b.r(14, 29, 15, 31, 'D').r(13, 32, 15, 33, 'V').r(13, 34, 17, 34, 'V').r(24, 29, 25, 30, 'D').r(23, 31, 25, 32, 'V').r(23, 33, 27, 33, 'V')
    b.art(18, 19, """
.DD........
DhhD.......
DhhD.......
DhhD.......
DhhhhDD....
DhhDhhhD...
DhhhhhhhMMM
.DhhhhhDMMM
..DDDDD.DDD
""")
    b.r(4, 34, 7, 34, 'v').r(0, 33, 2, 33, 'v').r(9, 33, 11, 33, 'V')
    b.art(33, 3, MOND)
    return b


def streicheln():
    b = Bild().kiesel(ZU + LACHT + BACKEN, dy=0)
    b.art(17, 1, """
...........DWWW.
..........DWWWW.
.......DDDWWWWD.
....DDDhhhhWWD..
..DDhhhhhhhhD...
.DhhhhhhhhhhD...
.DhhhDhhhhhhD...
DhhhDhhhDhhD....
DhhDhhhDhhhD....
.DDDhhDDhhD.....
....DD..DD......
""")
    for x, y in [(6, 9), (4, 12), (3, 16)]:
        b.r(x, y, x + 1, y, 'W').p(x - 1, y + 1, 'W')
    b.art(34, 15, """
.R.R.
RRRRR
RRRRR
.RRR.
..R..
""")
    return b


def steine():
    b = Bild().kiesel(blick(1, -1) + LACHT, dx=-6)
    y = 35
    for w, h, (hell, mitte, dunkel) in [(16, 5, 'HMD'), (13, 5, 'RRr'), (11, 4, 'HMD'), (8, 4, 'Wwh'), (6, 3, 'RRr')]:
        x = 32 - w // 2
        y -= h
        b.r(x + 1, y, x + w - 2, y + h - 1, mitte).r(x, y + 1, x + w - 1, y + h - 2, mitte)
        b.r(x + 1, y, x + w - 2, y, hell).r(x + 1, y + h - 1, x + w - 2, y + h - 1, dunkel)
    return b


def blasen():
    b = Bild()
    voll, leer = "..gg..\n.gWGg.\ngWGGGg\ngGGGGg\n.gGGg.\n..gg..", "..gg..\n.g..g.\ng.g..g\ng..g.g\n.g..g.\n..gg.."
    for y in range(5):
        for x in range(2):
            b.art(27 + 7 * x, 1 + 7 * y, leer if (x, y) in [(0, 0), (1, 1), (0, 2)] else voll)
    b.kiesel(blick(1) + LACHT, dx=-6)
    b.r(20, 17, 24, 19, 'M').r(24, 16, 27, 18, 'H')
    b.p(26, 13, 'W').p(34, 14, 'W').p(35, 20, 'W').p(27, 21, 'W')
    return b


def lichter():
    b = Bild()
    for x, hoch, an in [(0, 3, 'nnn Ynn nnn'), (27, 7, 'nnY nnn nYn')]:   # zwei Häuser, die meisten Fenster schon dunkel
        b.r(x, hoch + 3, x + 12, 34, 'u')
        for i in range(3):
            b.r(x + 5 - 2 * i, hoch + i, x + 7 + 2 * i, hoch + i, 'b')
        for j, reihe in enumerate(an.split()):
            for i, c in enumerate(reihe):
                b.r(x + 1 + 4 * i, hoch + 5 + 6 * j, x + 3 + 4 * i, hoch + 8 + 6 * j, 'Y' if c == 'Y' else 'k')
    b.kiesel(blick(1, -2) + LACHT)
    b.r(36, 12, 38, 15, 'Y')
    b.art(30, 14, """
......HH.
.....HHH.
....MMM..
...MMM...
..MMM....
.MMM.....
MMM......
DD.......
""")
    return b


def woerter():
    b = Bild()
    b.liegt(6, 20)
    for x, y, c in both(dots((3, 0), (4, 1), (5, 1), (6, 0))):
        b.p(x + 8, y + 27, 'K')
    b.art(1, 5, """
...rrr...
.rRrrrRr.
rrrrRrrrr
rRrrrrrRr
...www...
...www...
..wwwww..
""")
    b.art(14, 0, """
.....W....
....WW.B..
...WWW.BB.
..WWWW.BBB
.WWWWW.BBB
.....W....
bbbbbbbbbb
.bbbbbbbb.
""")
    b.art(28, 6, """
....VV....
..VVVVVV..
V.VVVVVV.V
VVVVVVVVV.
.VVVVVVV..
..VVVVV...
..vvvvv...
""")
    b.p(10, 15, 'v').p(12, 18, 'v').p(19, 12, 'v').p(19, 16, 'v').p(29, 16, 'v').p(27, 18, 'v')
    return b


KARTEN = {f.__name__: f for f in (
    ausatmen, tiere, farbe, faeuste, schmetterling, summen, schuh, fingertango, ohren, fingerbruecke, gehen, schuetteln, wand, loewe,
    trommel, apfelernte, wut, zaehlen, zehnjahre, schultern, tisch, anderehand, muenzturm, runde, strecken, baumeln, lied, handinhand,
    darfschwer, morgenklein, gesicht, warmehaende, licht, oper, federn, wach, geraeusch, augen, kopf, grille, falschherum, stirn,
    aufstehen, sohlen, streicheln, lichter, woerter, blasen, steine)}
KARTEN['blick'], KARTEN['bett'] = blick_weit, bett_machen

if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    for name, malen in KARTEN.items():
        malen().im.resize((W * 30, H * 30), Image.NEAREST).quantize(64).save(ZIEL / f'{name}.png', optimize=True)
