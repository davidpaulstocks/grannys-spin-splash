"""A gold cup with a star on its front and its back, on a wooden stand: it is thrown as loot and turns as it goes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CUP, CUP_DK, STAR, WOOD, WOOD_DK = '#eab049~gold', '#b9802a~gold', '#ffe08a~gold', '#7a4a35~wood', '#5d3728~wood'
CX = 128
m = Creature('trophy').part('body')
# One skin: up the inside, over the lip, down the outside to the foot.
CUP_ROWS = [(74, 0), (70, 40), (26, 58), (17, 61), (11, 66), (14, 72), (26, 72), (32, 68), (72, 67), (104, 58),
            (130, 40), (146, 20), (156, 12), (163, 18), (170, 13), (182, 15), (190, 30), (196, 38), (200, 0)]
m.lathe(CX, CUP_ROWS, lambda i, j: CUP_DK if i < 3 else CUP, 20)
for s in (-1, 1):
    ear = spline([(66, 42, 0, 7), (34, 34, 0, 7), (17, 62, 0, 7.5), (28, 98, 0, 7), (52, 118, 0, 6), (72, 112, 0, 6)], 9)
    m.tube([(CX + s * (128 - x), y, z, r) for x, y, z, r in ear], CUP, 6)
for turn in (1, -1):
    pts = []
    for i in range(10):
        a, r = math.pi * i / 5, 27 if i % 2 == 0 else 12
        pts.append((CX + math.sin(a) * r, 78 - math.cos(a) * r, 72))
    m.plate(pts, 16, STAR, 1.2, swap=None if turn > 0 else (lambda x, y, z: (2 * CX - x, y, -z)))
m.box((CX, 206, 0), (82, 16, 66), WOOD, 3)
m.box((CX, 229, 0), (108, 32, 86), lambda n: WOOD_DK if abs(n[1]) > 0.7 else WOOD, 4)
finish(m)
