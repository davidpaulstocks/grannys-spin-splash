"""Paper Plane Launcher (piercer): a ruled-paper jet lying on a bent wooden ruler for a bow."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 174.5
m = Kit('paper_plane_launcher', 350, (0.498, 0.436))
PAPER, FOLD, RULE, PEN, WOOD, WOOD_DK, BROWN = '#fbf8ec', '#c5cbe0', '#a9cfe6', '#8f97bd', '#efc060~wood', '#a8742a', '#b9824f~wood'

m.part('body')
m.plate([(174.5, 1, 14), (168, 26, 15), (118, 250, 12), (164, 250, 24), (170, 100, 22)], 6, PAPER, 1.6, mirror=CX)
m.plate([(174.5, 4, 9), (156, 250, 15), (174.5, 258, 9), (193, 250, 15)], 7, FOLD, 1.4)
m.lathe(CX, [(236, 0), (236, 26), (300, 27), (360, 21), (424, 18), (432, 17), (432, 13), (424, 0)], lambda i, j: FOLD if i > 4 else PAPER, 14, depth=0.8)
m.plate([(163, 187, 30), (113, 252, 20), (174.5, 257, 34), (174.5, 200, 32)], 6, PAPER, 1.6, mirror=CX)
for k in range(8):
    y = 74 + k * 15.5
    for s in (-1, 1):
        w = (y - 1) / 249 * 56
        m.strip((CX + s * 9, y, 23.4 - k * 0.05), (CX + s * (w * 0.93), y + 2, 14.6), 1.8, RULE, 1.0)

m.part('wing')
m.plate([(132, 196, 4), (35, 296, -4), (32, 334, -4), (149, 298, 6), (152, 230, 6)], 7, PAPER, 1.6, mirror=CX)
m.plate([(160, 298, 26), (109, 341, 16), (107, 371, 16), (164, 359, 26)], 6, PAPER, 1.6, mirror=CX)
for s in (-1, 1):
    x = lambda v: CX + s * (CX - v)  # noqa: B023,E731
    for v in (48, 62, 76, 90, 104, 118):
        top = 296 - (v - 35) / 97 * 100 + 6
        z = -4 + (v - 35) / 115 * 9
        m.strip((x(v), top, z), (x(v), 332 - (v - 32) / 117 * 36 - 5, z), 1.8, RULE, 1.2)
    for a, b in (((60, 326), (63, 306)), ((63, 306), (131, 278)), ((131, 278), (138, 298))):
        m.strip((x(a[0]), a[1], -1 + (a[0] - 35) / 115 * 9), (x(b[0]), b[1], -1 + (b[0] - 35) / 115 * 9), 2.4, PEN, 0)
    m.strip((x(110), 352, 16), (x(158), 336, 25), 2.2, PEN, 1.2)

m.part('fin')
spine = lambda px, py, pz: (CX + pz, px, py)  # noqa: E731
m.plate([(274, 20, 3), (330, 52, 3), (342, 52, 3), (373, 20, 3)], 6, PAPER, 1.6, swap=spine)
m.plate([(376, 14, 2), (384, 20, 2), (418, 19, 2), (420, 12, 2)], 4, FOLD, 1.0, swap=spine)

m.part('bow')
def ruler(s):  # noqa: E302
    m.moving('flapr_tie' if s > 0 else 'flapl_tie', CX + s * 26, 94)
    mid = spline([(CX, 92), (CX + s * 40, 95), (CX + s * 85, 105), (CX + s * 128, 122), (CX + s * 166, 141)], 10)
    rows = []
    for i, (x, y) in enumerate(mid):
        a, b = mid[max(0, i - 1)], mid[min(10, i + 1)]
        n = math.hypot(b[0] - a[0], b[1] - a[1])
        ox, oy = -(b[1] - a[1]) / n * 12.5 * s, (b[0] - a[0]) / n * 12.5 * s
        rows.append([(x - ox, y - oy, -4), (x - ox * 0.85, y - oy * 0.85, -1), (x + ox * 0.85, y + oy * 0.85, -1), (x + ox, y + oy, -4),
                     (x + ox, y + oy, -10), (x - ox, y - oy, -10)])
    m.rings(rows, lambda i, j: '#f8d584' if j == 0 else WOOD)
    for i in range(3, 20):
        q = i / 2
        k = min(9, int(q))
        u = q - k
        p = [mid[k][c] + (mid[k + 1][c] - mid[k][c]) * u for c in (0, 1)]
        d = [mid[k + 1][c] - mid[k][c] for c in (0, 1)]
        n = math.hypot(*d)
        ux, uy = d[1] / n * s, -d[0] / n * s
        l = 4 if i % 2 else 1
        m.strip((p[0] + ux * 10, p[1] + uy * 10, -1), (p[0] + ux * l, p[1] + uy * l, -1), 1.6, WOOD_DK, 0.8)
    m.ball((CX + s * 160, 138, -1.5), (3.4, 3.4, 1.6), WOOD_DK, 7, 4)
ruler(-1)
ruler(1)
m.part('body')
for s in (-1, 1):
    m.box((CX + s * 26, 94, 0), (15, 37, 22), BROWN, 3)

m.point('tie_l', 0.038 * 350, 0.302 * PIC_H)
m.point('tie_r', 0.959 * 350, 0.302 * PIC_H)
m.grip('cradle', (CX - 1, 405), (CX + 1, 405), 21)
finish(m)
