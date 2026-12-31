"""The golden key to the treasury: a heart for its bow, a collar, two teeth. The same back and front, for it spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold'
m = Creature('golden_key').part('body')


def heart(t):
    """Round the bow of the key, from its notch."""
    a = 2 * math.pi * t
    x = 16 * math.sin(a) ** 3
    y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
    return (128 + x * 3.1, 66 - y * 2.9, 0, 11.5)


N = 26
m.tube([heart(j / N) for j in range(N)], lambda i, j: LIT if j in (0, 1) else GOLD_, 8, 1.7, True)
m.ball((128, 68, 0), (13, 14, 14), '#ff4f7b~wet', 8, 5)  # a ruby hung in it
m.tube([(128, 44, 0, 3), (128, 58, 0, 3)], EDGE, 5)
m.lathe(128, [(110, 0), (111, 24), (118, 33), (125, 24), (130, 14), (136, 24), (142, 14), (222, 12), (228, 17), (236, 14), (240, 0)], lambda i, j: LIT if i in (1, 5, 8) else GOLD_, 12)
for y, w in ((178, 34), (204, 44)):
    m.box((128 + w / 2, y, 0), (w, 15, 26), GOLD_, 3)
    m.box((128 + w, y + 5, 0), (12, 22, 32), LIT, 3)
finish(m)
