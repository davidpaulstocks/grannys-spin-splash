"""The golden anchor: a ring, a stock with ball ends, a fat shank and two arms sweeping up to their flukes. The same back and front, for it spins as it falls."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffc93c~gold', '#ffe58c~gold', '#d9952a~gold'
m = Creature('golden_anchor').part('body')
m.tube([(128 + math.sin(a) * 23, 42 - math.cos(a) * 23, 0, 9) for a in (2 * math.pi * j / 14 for j in range(14))], LIT, 8, 1.0, True)
m.tube([(128, 66, 0, 13), (128, 120, 0, 14), (128, 180, 0, 18), (128, 206, 0, 21)], lambda i, j: LIT if j in (0, 5) else GOLD_, 10)
m.tube([(86, 92, -30, 11), (128, 92, 0, 12), (170, 92, 30, 11)], EDGE, 8)  # set across the arms, as a real one is
for s in (-1, 1):
    m.ball((128 + s * 51, 92, s * 36), 16, LIT, 9, 6)
    m.tube(spline([(128 + s * 6, 212, 0, 21), (128 + s * 44, 204, 0, 17), (128 + s * 76, 180, 0, 13), (128 + s * 92, 150, 0, 10)], 4), GOLD_, 9)
    tip = [(128 + s * a, y, 10) for a, y in ((102, 110), (124, 164), (98, 154), (68, 158))]
    m.plate(tip[::s], 20, LIT, 4)
m.ball((128, 214, 0), (17, 23, 17), EDGE, 9, 6)
finish(m)
