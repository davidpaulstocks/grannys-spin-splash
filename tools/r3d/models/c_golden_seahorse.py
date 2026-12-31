"""The golden seahorse: a ringed trunk of polished gold with its tail in a curl, a crown of points and one fin. Drawn over its painting
(public/sprites/visitors/golden_seahorse.webp) from the side; the same on both sides, for it spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE, FIN_ = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold', '#fff0b0~gold'
m = Creature('golden_seahorse').part('body')
# Neck, belly and the curl of the tail, every other ring standing proud.
line = [(118, 60, 21), (138, 84, 19), (148, 110, 28), (142, 138, 32), (128, 164, 25), (122, 188, 18), (132, 210, 14), (152, 222, 11.5), (170, 210, 9.5), (168, 192, 7.6), (154, 190, 5.6)]
pts = spline(line, 18)
m.tube([(x, y, 0, r * (1.09 if i % 2 else 0.95)) for i, (x, y, r) in enumerate(pts)], lambda i, j: (LIT if j in (6, 7, 8) else GOLD_) if i % 2 else EDGE, 10, 1.03)
m.ball((114, 52, 0), (31, 28, 29), GOLD_, 11, 6)
m.tube(spline([(98, 60, 0, 15), (76, 66, 0, 9.6), (56, 70, 0, 9), (48, 72, 0, 12)], 6), GOLD_, 9)
for i in range(5):  # the crown
    a = math.radians(-34 + i * 27)
    b = (114 + math.sin(a) * 24, 52 - math.cos(a) * 22)
    m.tube([(*b, 0, 8), (114 + math.sin(a) * (43 - 3 * i), 52 - math.cos(a) * (41 - 3 * i), 0, 2.6)], LIT if i % 2 else EDGE, 6)
for i in range(4):  # the fin down its back
    m.tube([(164 + 5 * (i in (1, 2)), 100 + i * 13, 0, 7), (190 + 8 * (i in (1, 2)), 92 + i * 17, 0, 3.4)], FIN_ if i % 2 else LIT, 6, 0.6)
for s in (-1, 1):
    m.ball((106, 48, s * 26), (8, 9, 4), '#3a2a18', 8, 4)
    m.ball((103.6, 45, s * 29.4), 2.6, '#fffdf2', 5, 3)
    for y, r in ((112, 5), (130, 6), (148, 5)):
        m.ball((140 - (y - 112) * .12, y, s * (29 if y < 140 else 28)), (r, r, 3), FIN_, 6, 3)
finish(m)
