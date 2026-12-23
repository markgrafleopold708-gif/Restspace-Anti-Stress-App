"""Zeichnet die Bilder für „Strohhalm-Atmen“ und „Schlafen wie Soldaten“. Aufruf: python3 atmen.py
Karten nach assets/kiesel/karten, die beweglichen Bilder nach assets/mitmachen."""
from PIL import Image
from karten import AUF, BACKEN, Bild, FROH, LACHT, MOND, ZIEL, ZU, W, H
from kiesel import both, dots, rect

MIT = ZIEL.parents[1] / 'mitmachen'


RUND = rect(10, 13, 13, 16) + dots((10, 13), (13, 13), (10, 16), (13, 16), c='M')
LINKS = -5  # Kiesel rückt zur Seite, damit der Strohhalm Platz hat


def halm(b):
    """Immer derselbe Strohhalm mit Knick, Kiesels Hand hält ihn. In der App ein eigenes Bild, das nie gedehnt wird."""
    for i, x in enumerate(range(17, 33)):
        c = 'R' if i // 2 % 2 else 'W'
        b.p(x, 24, c).p(x, 25, {'R': 'r', 'W': 'w'}[c])
    for i, y in enumerate(range(26, 31)):
        c = 'R' if i // 2 % 2 else 'W'
        b.p(31, y, c).p(32, y, {'R': 'r', 'W': 'w'}[c])
    return b.r(21, 27, 24, 28, 'M').r(24, 26, 27, 28, 'h').r(24, 25, 24, 25, 'h').r(26, 25, 26, 25, 'h').r(24, 29, 27, 29, 'D')


def saugt():
    return Bild().kiesel(AUF + BACKEN + RUND, dx=LINKS)


def schnaubt(auf):
    """Zwei Bilder im Wechsel: Die lockeren Lippen flattern."""
    welle = [(x, 14 + (((x - 8) // 2 + auf) % 2), 'K') for x in range(8, 16)]
    lippe = [(x, y + 1, 'H') for x, y, _ in welle]
    return Bild().kiesel(ZU + BACKEN + lippe + welle, dx=LINKS)


def zufrieden():
    return Bild().kiesel(FROH + BACKEN + LACHT, dx=LINKS)


def strohhalm():
    b = halm(saugt())
    for x, y in [(31, 32), (33, 33), (34, 33), (36, 32), (37, 32), (30, 34), (33, 35), (34, 35), (36, 34), (38, 30), (39, 30)]:
        b.p(x, y, 'B')
    return b


HELM = """
......gggggggg......
....ggGGGGgggggg....
...gGGGggggggvggg...
..gGGgggvvggggvggg..
..gGggggvvgggggggg..
.gggggggggggggggggg.
.kkkkkkkkkkkkkkkkkk.
""".replace('v', 'n')


def schlaeft(b, x, y):
    """Kiesel liegt mit Helm. Der Helm sitzt links auf dem Kopf."""
    b.liegt(x, y)
    for d in (0, 7):
        for px, py in ((7, 8), (8, 9), (9, 9), (10, 8)):
            b.p(x + px + d, y + py, 'K')
    return b.art(x + 2, y - 2, HELM)


def soldat():
    b = Bild()
    b.r(0, 33, 39, 35, 'g').r(0, 33, 39, 33, 'G')
    b.r(3, 29, 36, 32, 'y').r(3, 29, 36, 29, 'Y')      # Isomatte
    b.r(3, 30, 4, 31, 'Y').r(35, 30, 36, 31, 'Y')
    schlaeft(b, 6, 16)
    b.art(33, 1, MOND)
    for x, y in [(3, 5), (12, 2), (21, 7), (27, 3)]:
        b.p(x, y, 'W')
    b.art(27, 9, 'VVVV\n..V.\n.V..\nVVVV').art(33, 11, 'VVV\n.V.\nVVV')
    return b


def kanu():
    """64 x 28 Blöcke: Kiesel liegt mit Helm im Kanu."""
    b = Bild()
    b.im = Image.new('RGBA', (64, 28), (0, 0, 0, 0))
    p = b.p

    def setz(x, y, c):
        if 0 <= x < 64 and 0 <= y < 28:
            from karten import F
            b.im.putpixel((x, y), tuple(bytes.fromhex(F[c][1:])) + (255,))
        return b
    b.p = setz
    schlaeft(b, 18, 4)
    for y, (l, r) in enumerate([(3, 60), (4, 59), (5, 58), (6, 57), (7, 56), (9, 54), (12, 51)]):
        b.r(l, 14 + y, r, 14 + y, 'r')
    b.r(3, 14, 60, 14, 'R')
    for x, y in ((1, 11), (2, 12), (2, 13), (3, 13)):
        for s in (x, 63 - x):
            setz(s, y, 'R' if y < 13 else 'r')
    b.r(8, 17, 55, 17, 'y')
    return b


if __name__ == '__main__':
    gross = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST).quantize(64)
    for name, malen in (('strohhalm', strohhalm), ('soldat', soldat)):
        gross(malen().im, 30).save(ZIEL / f'{name}.png', optimize=True)
    for name, malen in (('strohhalm-halm', lambda: halm(Bild())), ('strohhalm-saugt', saugt), ('strohhalm-schnaubt-0', lambda: schnaubt(0)), ('strohhalm-schnaubt-1', lambda: schnaubt(1)), ('strohhalm-froh', zufrieden), ('kanu', kanu)):
        gross(malen().im, 20).save(MIT / f'{name}.png', optimize=True)
