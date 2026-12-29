"""Colours, blends and curves of the 3D blasters: plain Python, no Blender."""
import math

PIC_H = 480.0

# Palette read off the paintings (sRGB).
INK = '#1f2138'
WHITE = '#fbfaf5'
GOLD = '#eab84e~gold'
GOLD_DK = '#c98f2e~gold'
STEEL = '#b9c0cd'
STEEL_DK = '#8790a3'
ORANGE = '#f07f33'
ORANGE_DK = '#cf5f22'
BLUE = '#5aa9dc'
BLUE_DK = '#3b7fbd'
NAVY = '#3a66a8'
PINK = '#f0709f'
WATER = '#5bbbe8~wet'
WATER_DK = '#46a3d8~wet'
GLASS = '#d5ecf8~wet'
RED = '#d8434e'


# What a face is made of, written after its colour ('#8a5a2b~wood'): the paint's own looks (LOOKS in
# src/r3d/paint/paint.data.ts), carried to the game in the colour's spare fourth number.
LOOKS = {'plain': 2, 'gold': 12, 'fur': 6, 'wood': 8, 'leather': 9, 'rubber': 10, 'wet': 11}


def look(hexa, name):
    """The same colour, made of `name`."""
    return hexa[:7] + '~' + name


def lin(hexa):
    """sRGB hex to linear rgba, as glTF wants vertex colours; the last number is its look."""
    hexa, _, made = hexa.partition('~')
    out = []
    for i in (1, 3, 5):
        c = int(hexa[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, LOOKS[made] / 100 if made else 0.0)


def mix(a, b, k):
    """A colour `k` of the way from a to b."""
    a, b, made = a[:7], b[:7], a[7:]
    pa, pb = ([int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in (a, b))
    return '#' + ''.join('%02x' % round(x + (y - x) * k) for x, y in zip(pa, pb)) + made


def spline(pts, n):
    """`n`+1 points along a Catmull-Rom curve through `pts` (tuples of any width)."""
    p = [pts[0], *pts, pts[-1]]
    out = []
    spans = len(pts) - 1
    for i in range(n + 1):
        t = i / n * spans
        s = min(int(t), spans - 1)
        u = t - s
        a, b, c, d = p[s:s + 4]
        out.append(tuple(
            0.5 * (2 * q + (r - o) * u + (2 * o - 5 * q + 4 * r - w) * u * u + (3 * q - o - 3 * r + w) * u ** 3)
            for o, q, r, w in zip(a, b, c, d)))
    return out


class Lathe:
    """A turned solid already added: tells where its front is, so things can sit on it."""

    def __init__(self, cx, cz, rows, depth):
        self.cx, self.cz, self.rows, self.depth = cx, cz, sorted(rows), depth

    def radius(self, y):
        for (y0, r0), (y1, r1) in zip(self.rows, self.rows[1:]):
            if y0 <= y <= y1:
                return r0 + (r1 - r0) * ((y - y0) / (y1 - y0) if y1 > y0 else 0)
        return 0.0

    def front(self, x, y, sink=0.0):
        """The front point at picture (x, y), pushed `sink` px inside."""
        r = max(0.0, self.radius(y) - sink)
        dx = max(-r, min(r, x - self.cx))
        return (self.cx + dx, y, self.cz + math.sqrt(r * r - dx * dx) * self.depth)
