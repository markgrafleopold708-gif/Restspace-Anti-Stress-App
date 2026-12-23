"""Zeichnet Kiesels Laufbilder und die Landschaften für die Geh-Übungen. Aufruf: python3 spaziergang.py
Landschaft: Streifen, die links und rechts nahtlos aneinanderpassen. fern und nah ziehen verschieden schnell vorbei."""
import math
from pathlib import Path
from PIL import Image
import karten
from karten import Bild, F, FROH, LACHT, STRICH, blick, rect, laufen

ZIEL = Path(__file__).parents[3] / 'assets' / 'spaziergang'
F.update({'1': '#2b4037', '2': '#263a31', '3': '#482f27', '4': '#40291f', '5': '#2a3d4c', '6': '#253644',
          'q': '#4a6354', 'e': '#6b483d', 'u': '#476178', 't': '#4a332b', 'T': '#6e4a3b'})
SONNENBRILLE = rect(1, 22, 6, 6) + rect(2, 9, 7, 9) + rect(14, 21, 7, 9) + rect(3, 8, 10, 10) + rect(15, 20, 10, 10) \
    + [(4, 7, 'W'), (3, 8, 'W'), (16, 7, 'W'), (15, 8, 'W')]
RECHTS = [(x + 2, y, c) for x, y, c in LACHT]
GESICHT = {'gehen': blick(2) + RECHTS, 'runde': [(x + 1, y, c) for x, y, c in STRICH] + RECHTS, 'licht': SONNENBRILLE + RECHTS}


def schritt(gesicht, weit):
    b = Bild()
    if weit:
        b.art(31, 22, 'MMM...\n.MMMM.\n..MMHH\n....HH').art(4, 22, '...MMM\n.MMMM.\nHHMM..\nHH....')
    b.kiesel(gesicht, dy=0 if weit else -1)
    laufen(b, 0, 0 if weit else -1, weit)
    if not weit:   # Arme hängen beim Durchschwingen locker herunter
        b.art(5, 21, '..MM\n.MMM\n.MM.\n.HH.\n.HH.').art(31, 21, 'MM..\nMMM.\n.MM.\n.HH.\n.HH.')
        b.r(0, 34, 39, 35, '_').r(14, 33, 18, 34, 'M').r(23, 32, 27, 33, 'M').r(15, 30, 16, 32, 'D').r(23, 30, 24, 31, 'D')
    return b.im


class Streifen(Bild):
    """Wie Bild, aber was rechts hinausragt, kommt links wieder herein."""
    def __init__(self, w, h):
        self.w, self.h, self.im = w, h, Image.new('RGBA', (w, h), (0, 0, 0, 0))

    def p(self, x, y, c):
        if 0 <= y < self.h:
            self.im.putpixel((x % self.w, y), (0, 0, 0, 0) if c == '_' else tuple(bytes.fromhex(F[c][1:])) + (255,))
        return self


def huegel(hinten, vorne):
    s = Streifen(96, 30)
    for x in range(96):
        a = 2 * math.pi * x / 96
        s.r(x, round(12 + 5 * math.sin(a + 1) + 3 * math.sin(2 * a)), x, 29, hinten)
        s.r(x, round(21 + 3 * math.sin(2 * a + 2) + 2 * math.sin(a)), x, 29, vorne)
    return s


def baum(s, x, y, dunkel, hell, stamm='r'):
    s.art(x, y - 15, """
...aaaa...
..aAAAaa..
.aAAAAaaa.
aAAAAaaaaa
aAAaaaaaaa
aaaaaaaaaa
.aaaaaaaa.
..aassaa..
....ss....
....ss....
....ss....
""".replace('a', dunkel).replace('A', hell).replace('s', stamm)).r(x + 4, y - 4, x + 5, y - 1, stamm)


def tanne(s, x, y, dunkel, hell):
    for i, w in enumerate((1, 2, 3, 2, 3, 4, 3, 4, 5, 6)):
        s.r(x - w + 1, y - 13 + i, x + w, y - 13 + i, dunkel).r(x - w + 1, y - 13 + i, x - w + 1 + w // 2, y - 13 + i, hell)
    s.r(x, y - 3, x + 1, y - 1, 'r')


def haus(s, x, y, dach, wand, licht):
    for i in range(6):
        s.r(x + 6 - i, y - 16 + i, x + 7 + i, y - 16 + i, dach)
    s.r(x + 1, y - 10, x + 12, y - 1, wand).r(x + 3, y - 8, x + 5, y - 5, licht).r(x + 8, y - 6, x + 10, y - 1, dach)


def zaun(s, x, y, n, c):
    s.r(x, y - 5, x + n * 4, y - 5, c).r(x, y - 2, x + n * 4, y - 2, c)
    for i in range(n + 1):
        s.r(x + 4 * i, y - 7, x + 4 * i, y - 1, c)


BUSCH = "..aa...\n.aAAaa.\naAAaaaa\naaaaaaa"
HALM = "a...a\n.a.a.\n.aaa."
BLUME = ".W.\nWYW\n.W.\n.a.\n.a."
SCHNECKE = "W.W.....\n.W.RRR..\nWKRrrrR.\nWWRrRrR.\nWWRrrRR.\n.WWWWWWW"
IGEL = "...tTtT...\n..TtTtTtT.\n.tTtTtTtTR\nTtTtTtTRKR\ntTtTtTRRRK\n..R...R..."
VOGEL = ".bbb...\nYbKbb..\n.bbBBb.\n..bBBbb\n...Y.Y."


def kulisse(name):
    fern = {'gehen': huegel('2', '1'), 'runde': huegel('4', '3'), 'licht': huegel('6', '5')}[name]
    s, v = Streifen(128, 24), Streifen(128, 12)
    if name == 'gehen':
        tanne(s, 8, 24, 'g', 'G'), tanne(s, 19, 24, 'q', 'g'), baum(s, 34, 24, 'g', 'G'), zaun(s, 52, 24, 5, 'q')
        haus(s, 80, 24, 'r', 'w', 'Y'), tanne(s, 104, 24, 'g', 'G'), s.art(114, 20, BUSCH.replace('a', 'q').replace('A', 'g'))
        for x, y in [(4, 2), (47, 7), (90, 1), (118, 6)]:
            v.art(x, y, HALM.replace('a', 'g'))
        for x, y in [(24, 5), (70, 1), (74, 4)]:
            v.art(x, y, BLUME.replace('a', 'G'))
        v.art(102, 5, SCHNECKE)
    if name == 'runde':
        baum(s, 4, 24, 'r', 'R', 'T'), baum(s, 28, 24, 'e', 'r', 'T'), haus(s, 50, 24, 'e', 'r', 'Y')
        baum(s, 74, 24, 'r', 'R', 'T'), zaun(s, 90, 24, 4, 'e')
        s.r(112, 8, 113, 23, 'T').r(110, 3, 115, 7, 'Y').r(110, 2, 115, 2, 'T').r(111, 1, 114, 1, 'T')   # Laterne
        for x, y, c in [(6, 3, 'R'), (15, 8, 'Y'), (31, 2, 'r'), (40, 7, 'R'), (64, 4, 'Y'), (71, 9, 'r'), (108, 3, 'R'), (121, 8, 'r')]:
            v.r(x, y, x + 1, y, c).r(x + 1, y + 1, x + 2, y + 1, c)
        v.art(86, 4, IGEL)
    if name == 'licht':
        haus(s, 4, 24, 'b', 'u', 'Y'), haus(s, 20, 24, 'u', 'b', 'Y'), baum(s, 40, 24, 'b', 'B'), zaun(s, 56, 24, 4, 'u')
        haus(s, 78, 24, 'b', 'u', 'Y'), baum(s, 98, 24, 'u', 'b'), s.art(114, 20, BUSCH.replace('a', 'u').replace('A', 'b'))
        for x, y in [(2, 5), (38, 2), (84, 6), (120, 3)]:
            v.art(x, y, HALM.replace('a', 'b'))
        for x, y in [(18, 2), (22, 5), (62, 4), (104, 1)]:
            v.art(x, y, BLUME.replace('a', 'G'))
        s.art(60, 12, VOGEL)
    return {'fern': fern.im, 'mitte': s.im, 'nah': v.im}


def speichern(im, name, k=15):
    im.resize((im.width * k, im.height * k), Image.NEAREST).quantize(64).save(ZIEL / f'{name}.png', optimize=True)


if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    for n, g in GESICHT.items():
        speichern(schritt(g, True), f'{n}-1', 20), speichern(schritt(g, False), f'{n}-2', 20)
        for teil, im in kulisse(n).items():
            speichern(im, f'{n}-{teil}')
    s = Bild()
    karten.sonne(s, 0, 0)
    s.r(1, 3, 7, 6, 'Y').r(2, 2, 6, 7, 'Y')
    speichern(s.im.crop((0, 0, 9, 9)), 'sonne', 20)
