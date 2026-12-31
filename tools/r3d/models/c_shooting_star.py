"""The shooting star, the big surprise: a fat gold star with a smile, five ribbons of rainbow streaming up behind it."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffd23c~gold', '#fff0a0~gold', '#f09a2a~gold'
TAU = 2 * math.pi
m = Creature('shooting_star').part('body')
CX, CY = 112, 158
rim = lambda k, z: [(CX + math.sin(TAU * j / 10) * (76 if j % 2 == 0 else 43) * k, CY - math.cos(TAU * j / 10) * (76 if j % 2 == 0 else 43) * k, z) for j in range(10)]
m.rings([[(CX, CY, -34)], rim(0.6, -27), rim(0.93, -10), rim(1, 0), rim(0.93, 10), rim(0.6, 27), [(CX, CY, 34)]], lambda i, j: EDGE if i in (2, 3) else (LIT if i == 5 or j in (8, 9) else GOLD_))
for s in (-1, 1):
    x = CX + s * 17
    m.ball((x, CY - 4, 31), (9, 13, 5), INK, 8, 4)
    m.ball((x - 3, CY - 9, 35), (3.4, 4, 2), WHITE, 5, 3)
    m.ball((CX + s * 33, CY + 12, 26), (8, 5, 4), '#ff8f7a', 7, 3)
m.tube([(CX + k * 12, CY + 14 + 7 * (1 - k * k), 33, 2.6) for k in (-1, -.5, 0, .5, 1)], INK, 4)
for i, col in enumerate(('#ff5a6e', '#ff9a3c', '#ffe45c', '#6fdc7a', '#5fb8ff')):  # the ribbons, a wave in each
    k = i - 2
    base = Vector((CX + 22 + k * 11, CY - 26 + k * 10, -14 - abs(k) * 2))
    pts = []
    for j in range(7):
        t = j / 6
        p = base + Vector((88 * t + k * 3 * t, -112 * t + k * 5 * t, -18 * t)) + Vector((8, 7, 0)) * math.sin(t * 7 + 0.4) * t
        pts.append((*p, 7.6 * (1 - 0.75 * t ** 2) + 0.6))
    m.tube(pts, col, 5, 0.8)
for x, y, r in ((44, 74, 8), (214, 128, 9), (30, 214, 6)):
    m.ball((x, y, 0), r, LIT, 6, 4)
finish(m)
