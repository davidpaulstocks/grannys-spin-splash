"""A cupcake: a pleated mint case, a sponge, a swirl of pink icing and a cherry."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CASE, CASE_DK, SPONGE, ICE, ICE_LT, CHERRY = '#9fded6', '#74c3ba', '#c98d5c', '#ec86c2', '#f4a6d2', '#d8344a~wet'
CX = 128
m = Creature('cupcake').part('body')
m.lathe(CX, [(150, 76), (156, 78), (244, 54), (248, 0)], lambda i, j: CASE_DK if j % 2 else CASE, 28, 0, 1.0, 0.08)
m.ball((CX, 150, 0), (72, 22, 72), SPONGE, 16, 6)
# The icing: a rope wound up to a point round a soft cone.
m.lathe(CX, [(44, 0), (60, 14), (100, 40), (146, 58), (150, 0)], ICE, 12)
turns, steps = 3.2, 34
rope = []
for i in range(steps + 1):
    k = i / steps
    a = k * turns * 2 * math.pi
    r = 58 * (1 - k) ** 0.8 + 3
    rope.append((CX + math.sin(a) * r, 142 - 88 * k, math.cos(a) * r, 17 - 7 * k))
m.tube(rope, lambda i, j: ICE_LT if j in (0, 1) else ICE, 7)
m.ball((CX, 34, 0), (18, 17, 18), CHERRY, 10, 6)
m.ball((CX - 6, 28, 14), (4, 4, 3), WHITE, 5, 3)
m.tube(spline([(CX, 22, 0, 2.2), (CX + 6, 8, 0, 2.2), (CX + 16, 2, 0, 2.6)], 4), '#5a3d2b', 5)
finish(m)
