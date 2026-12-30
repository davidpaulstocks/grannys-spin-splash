"""Peg crab: a wooden clothes peg that walks on eight thin legs, with a spring, stalk eyes and two claws."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

W1, W2, SPR = '#c99a6a~wood', '#a8774a~wood', '#aab0bb'
m = Creature('peg_crab').part('body')
# Two long boards of the peg, angled like a closed beak, with a clear gap between them.
m.box((128, 98, -22), (124, 32, 44), W1, 6, (0, 0, -24))
m.box((132, 114, 22), (124, 32, 44), W2, 6, (0, 0, -24))
m.tube(spline([(118, 96, -6, 4), (128, 94, 0, 4), (134, 108, 6, 4)], 4), SPR, 5)
m.ball((128, 102, 0), (9, 9, 26), SPR, 7, 4)
for s in (-1, 1):
    x = 70 + (s + 1) * 28
    m.tube([(x, 112, 6, 3), (x - 4, 80, 10, 3)], INK if False else '#8a6a4a', 4)
    m.ball((x - 4, 72, 10), 12, WHITE, 8, 6)
    m.ball((x - 4, 72, 20), (6, 7, 3), INK, 6, 4)
# Walking legs, four each side.
for s in (-1, 1):
    for i, (dx, dy) in enumerate(((-22, 0), (-2, 6), (18, 8), (38, 4))):
        x0 = 128 + s * (24 + i * 10)
        m.tube(spline([(x0, 126 + i * 2, 0, 3.4), (x0 + s * (28 + dx * 0.2), 150 + dy, 8, 3), (x0 + s * (34 + i * 8), 196 + dy, 14, 2.6)], 4), '#c59767~wood', 4)
for s, n in ((-1, 'claw_l'), (1, 'claw_r')):
    m.limb(n, 128 + s * 40, 120, 8)
    m.tube(spline([(128 + s * 40, 120, 8, 4), (128 + s * 74, 112, 16, 4), (128 + s * 98, 88, 34, 4)], 4), '#c59767~wood', 4)
    m.box((128 + s * 106, 78, 34), (20, 28, 18), '#d9a977~wood', 3.5, (0, 0, s * 20))
    m.box((128 + s * 94, 66, 34), (10, 22, 14), '#d9a977~wood', 3, (0, 0, -s * 36))
finish(m)
