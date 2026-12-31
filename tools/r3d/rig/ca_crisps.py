"""Crunch, the Bunch's heavy: a crisp packet puffed up to bursting, his torn top a jaw and the crisps flying out of it. Run: blender -b --python ca_crisps.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

BAG, BAG_DK, FLASH, FOIL, FOIL_LT, CRISP, CRISP_DK = '#35b06a', '#23875a', '#ffe06a', '#c3cbd9', '#eef1f6', '#ffc857', '#e79a34'
BONES = {
    'body': ((128, 216, 0), (128, 140, 0), None),
    'top': ((128, 112, -26), (128, 40, 0), 'body'),
    'heap': ((128, 116, 0), (128, 80, 0), 'body'),
    'arm_l': ((68, 146, 10), (36, 176, 24), 'body'),
    'arm_r': ((188, 146, 10), (220, 176, 24), 'body'),
    'tie': ((128, 198, 40), (128, 230, 44), 'body'),
    **feet(30, 212),
}


def pillow(m, rows, colour, segs=16, crease=0.0):
    """A stuffed bag: `rows` of (y, half width, half depth), its corners square and its middle fat."""
    rings = []
    for i, (y, w, d) in enumerate(rows):
        ring = []
        for j in range(segs):
            a = 2 * math.pi * j / segs + math.pi / segs
            c, s = math.cos(a), math.sin(a)
            k = 1 / max(abs(c), abs(s)) ** 0.55
            r = 1 + crease * (1 if (j + i) % 2 else -1)
            ring.append((128 + c * w * k * r, y, s * d * k * r))
        rings.append(ring)
    m.rings(rings, colour)


def crisp(m, x, y, z, r, turn, colour=CRISP):
    """One curved crisp."""
    a, b, c = (math.radians(t) for t in turn)
    rot = Matrix.Rotation(c, 3, 'Z') @ Matrix.Rotation(b, 3, 'Y') @ Matrix.Rotation(a, 3, 'X')
    at = lambda u, v, w: tuple(Vector((x, y, z)) + rot @ Vector((u * r, v * r, w * r)))
    n = 8
    rim = [(math.cos(2 * math.pi * j / n), math.sin(2 * math.pi * j / n) * 0.8) for j in range(n)]
    v = [at(u, w, 0.42 * u * u - 0.2 * w * w + e) for e in (0.07, -0.07) for u, w in rim] + [at(0, 0, 0.07), at(0, 0, -0.07)]
    f = [(2 * n, j, (j + 1) % n) for j in range(n)] + [(2 * n + 1, n + (j + 1) % n, n + j) for j in range(n)] + [(j, n + j, n + (j + 1) % n, (j + 1) % n) for j in range(n)]
    m.raw(v, f, [colour] * (2 * n) + [CRISP_DK] * n)


def crimp(m, y0, y1, w, d, n, colour, up=True):
    """The pinched end: a foil frill cut in points."""
    v, f = [], []
    for i in range(n + 1):
        x = 128 - w + 2 * w * i / n
        z = 3 * (1 if i % 2 else -1)
        v += [(x, y0, z + d), (x, y1 + (6 if i % 2 else 0) * (1 if up else -1), z + d), (x, y0, z + d - 5), (x, y1 + (6 if i % 2 else 0) * (1 if up else -1), z + d - 5)]
    for i in range(n):
        a, b = 4 * i, 4 * i + 4
        f += [(a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2), (a + 1, b + 1, b + 3, a + 3), (a, a + 2, b + 2, b)]
    f += [(0, 1, 3, 2), (4 * n, 4 * n + 2, 4 * n + 3, 4 * n + 1)]
    m.raw(v, f, colour)


def build():
    m = RigModel('ca_crisps')
    m.part('body')
    pillow(m, [(118, 0, 0), (118, 52, 24), (114, 55, 27), (134, 56, 38), (164, 58, 44), (192, 57, 38), (210, 52, 20), (212, 0, 0)], BAG, 16, 0.012)
    crimp(m, 208, 222, 54, 3, 10, FOIL, False)
    # A burst on his belly with a crisp on it.
    star = []
    for j in range(20):
        a, r = 2 * math.pi * j / 20, 36 if j % 2 else 25
        x, y = 128 + math.sin(a) * r * 1.2, 165 - math.cos(a) * r * 0.8
        star.append((x, y, 50.5 - ((x - 128) / 60) ** 2 * 10))
    m.raw(star + [(128, 165, 52)], [(20, j, (j + 1) % 20) for j in range(20)], FLASH, False)
    crisp(m, 128, 165, 54, 19, (10, 0, -14))
    fangs(m, 128, 120, 27, 98, 8, -15, 0, FOIL_LT)
    m.part('heap')
    for x, y, z, r, t in ((104, 112, 6, 24, (60, 10, 0)), (150, 110, 4, 25, (50, -20, 20)), (128, 104, 12, 24, (30, 0, 10)), (92, 102, -4, 20, (10, 40, 30)), (166, 98, -4, 20, (14, -36, -20)), (126, 94, -6, 22, (0, 12, -30))):
        crisp(m, x, y, z, r, t, CRISP if x != 128 else '#ffd982')
    m.part('top')
    # The torn-off upper half, foil inside.
    pillow(m, [(110, 0, 0), (110, 50, 22), (112, 55, 27), (92, 57, 34), (66, 54, 28), (46, 50, 10), (44, 0, 0)], BAG, 16, 0.012)
    m.box((128, 111, 0), (92, 3, 40), FOIL, 0)
    crimp(m, 48, 30, 50, 3, 10, FOIL)
    m.strip((76, 58, 24), (180, 58, 24), 5, FLASH, 1)
    fangs(m, 128, 108, 27, 100, 8, 16, 0, FOIL_LT)
    eyes(m, 128, 78, 33, 21, 17, tilt=24)
    m.part('tie')
    bow(m, 128, 200, 42, 0.78)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 54, 146, 8, 9), (128 + s * 78, 160, 18, 8), (128 + s * 88, 176, 26, 8)], BAG_DK)
        mitt(m, 128 + s * 91, 182, 29, 13, FLASH, s)
    legs(m, 30, 208, 0, BAG_DK, '#d9453f~leather', 12, 1.12)
    return m


def spill(p, busy):
    k = (1, 2.4, 1.6)[busy]
    return dict(heap=(bend(2 * p, 4 * k), bend(p, 5 * k), 0, 0, 0, k * abs(bend(2 * p, 1.6))))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=30, up=5, lean=6, stride=38, own=spill, throw=(
        dict(body=(-16, 0, 0, 0, 0, -2), top=(-56, 0, 0), heap=(0, 0, 0, 0, 0, 3), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(26, 0, 0, 0, -4, 2), top=(-10, 0, 0), heap=(20, 0, 0, 0, -6, 8), arm_l=(40, 20, 0), arm_r=(40, -20, 0)))))
