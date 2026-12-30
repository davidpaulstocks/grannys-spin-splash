"""The treasure chest: planks and gold bands, a lid with a red lining that swings up on its hinge, and gold inside. It is drawn square on; the game looks at it from above and to one side."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prop import *  # noqa: E402,F403

WOOD, WOOD_LT, WOOD_DK, LINING = '#7e4a33~wood', '#8d563c~wood', '#573021~wood', '#9c2c38'
BAND, BAND_LT, COIN, COIN_DK, HOLE = '#bf9446~gold', '#d2aa5c~gold', '#ddb558~gold', '#b58a3c~gold', '#1f2138'
CX, W, D = 160, 88, 56
TOP, FOOT = 118, 206
m = Prop('chest', 320, 243, 320).part('body')
# Three planks a side, each its own block, so the seams are real.
H = (FOOT - TOP) / 3
for i in range(3):
    y = TOP + H * (i + 0.5)
    m.box((CX, y, 0), (W * 2 - 4, H - 0.8, D * 2 - 4), lambda n, i=i: WOOD_DK if n[1] < -0.7 else (WOOD, WOOD_LT, WOOD)[i], 1.6)
for y, t in ((TOP + 5, 11), (FOOT - 5, 11)):
    for z in (-D, D):
        m.box((CX, y, z), (W * 2 + 6, t, 7), BAND, 2)
    for x in (-W, W):
        m.box((CX + x, y, 0), (7, t, D * 2 - 4), BAND, 2)
for sx in (-1, 1):
    for sz in (-1, 1):
        m.box((CX + sx * (W - 3), (TOP + FOOT) / 2, sz * (D - 3)), (17, FOOT - TOP + 5, 17), BAND_LT, 3)
        for y in (TOP + 6, FOOT - 6):
            m.box((CX + sx * (W - 3), y, sz * (D - 3)), (23, 18, 23), BAND, 4)
            m.ball((CX + sx * (W - 4), y, sz * (D + 9)), (4, 4, 3), BAND_LT, 6, 3)
    x = CX + sx * (W + 5)
    m.tube([(x, 152, -15, 3.4), (x + sx * 7, 158, -15, 3.4), (x + sx * 9, 170, -9, 3.4), (x + sx * 9, 170, 9, 3.4),
            (x + sx * 7, 158, 15, 3.4), (x, 152, 15, 3.4)], BAND_LT, 6)
# The lock: a shield with a keyhole.
m.plate([(CX - 21, 112, D + 9), (CX + 21, 112, D + 9), (CX + 22, 140, D + 9), (CX + 13, 156, D + 9), (CX, 162, D + 9),
         (CX - 13, 156, D + 9), (CX - 22, 140, D + 9)], 10, BAND_LT, 2.5)
m.ball((CX, 131, D + 9), (6, 6, 2.5), HOLE, 8, 4)
m.plate([(CX - 3, 133, D + 11.5), (CX + 3, 133, D + 11.5), (CX + 5.5, 149, D + 11.5), (CX - 5.5, 149, D + 11.5)], 4, HOLE, 0.5)


def coin(x, y, z, tilt, spin, r=14.5):
    """A thick coin lying at a tilt."""
    n = Vector((math.sin(tilt) * math.cos(spin), -math.cos(tilt), math.sin(tilt) * math.sin(spin)))
    side = n.cross(Vector((0, 0, 1) if abs(n.z) < 0.9 else (1, 0, 0))).normalized()
    up = side.cross(n)
    ring = lambda k, h: [tuple(Vector((x, y, z)) + n * h + (side * math.cos(a) + up * math.sin(a)) * r * k)  # noqa: E731
                         for a in (2 * math.pi * j / 9 for j in range(8))]
    m.rings([ring(1, -2.4), ring(1, 2)], COIN)


def heap(x, z, rx, rz, y, up, n, seed):
    """Coins laid over a mound."""
    m.ball((x, y, z), (rx, up, rz), COIN_DK, 12, 6)
    gold = math.pi * (3 - math.sqrt(5))
    for i in range(n):
        k = math.sqrt((i + 0.5) / n)
        a = i * gold + seed
        h = math.sqrt(max(0.0, 1 - k * k * 0.92))
        coin(x + math.cos(a) * k * rx * 0.9, y - up * h - 1, z + math.sin(a) * k * rz * 0.9, 0.18 + 0.55 * k, a + (i % 3) * 0.4)


m.part('coins')
heap(CX, 0, W - 12, D - 10, TOP + 6, 24, 15, 0.4)
# More: the chest full to the brim, with coins about its foot (every state but `sad`). The most: bars too (`wind`).
m.part('nosad_more')
heap(CX, 4, W - 22, D - 14, TOP - 8, 38, 14, 1.3)
heap(278, 30, 26, 18, FOOT + 2, 13, 7, 2.2)
m.part('wind_more')
for x, y, z in ((26, FOOT - 6, 22), (26, FOOT - 6, 50), (26, FOOT - 24, 36)):
    m.box((x, y, z), (44, 17, 25), lambda n: BAND_LT if n[1] < -0.6 else BAND, 4)

# The lid: a half barrel, hollow, hinged along the back.
m.limb('lid', CX, TOP - 2, -D)
SEG = 9
RO, RI = D + 2, D - 8


def arch(x, r, ry=None):
    ry = ry or r
    return [(x, TOP - 2 - math.sin(math.pi * i / SEG) * ry, math.cos(math.pi * i / SEG) * r) for i in range(SEG + 1)]


def shell(x0, x1, ro, ri, colour, inner):
    a, b, c, d = arch(x0, ro), arch(x1, ro), arch(x1, ri), arch(x0, ri)
    n = SEG + 1
    faces, cols = [], []
    for i in range(SEG):
        faces += [(i, i + 1, n + i + 1, n + i), (2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i),
                  (i, i + 1, 3 * n + i + 1, 3 * n + i), (n + i, n + i + 1, 2 * n + i + 1, 2 * n + i)]
        cols += [colour(i) if callable(colour) else colour, inner, inner, inner]
    for i in (0, SEG):
        faces.append((i, n + i, 2 * n + i, 3 * n + i))
        cols.append(BAND)
    m.raw([*a, *b, *c, *d], faces, cols)


shell(CX - W + 4, CX + W - 4, RO - 3, RI, lambda i: (WOOD, WOOD_LT, WOOD)[i % 3], LINING)
for sx in (-1, 1):
    # The closed end, lined with red.
    x = CX + sx * (W - 3)
    out, back = arch(x + sx * 3, RO - 4), arch(x - sx * 3, RO - 4)
    n = SEG + 1
    faces = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    m.raw([*out, *back], faces, [WOOD, LINING, *([BAND] * n)])
    lo, hi = sorted((CX + sx * (W - 14), CX + sx * (W + 5)))
    shell(lo, hi, RO + 4, RO - 6, BAND_LT, BAND)
    for i in (1.6, 7.4):
        a = math.pi * i / SEG
        m.ball((CX + sx * (W - 4), TOP - 2 - math.sin(a) * (RO + 4), math.cos(a) * (RO + 4)), 3.6, BAND, 6, 3)
for z in (D - 1, -D + 1):
    m.box((CX, TOP - 5, z), (W * 2 + 4, 10, 9), BAND, 2)
m.box((CX, TOP - 9, D + 7), (32, 24, 8), BAND_LT, 3)
finish(m)
