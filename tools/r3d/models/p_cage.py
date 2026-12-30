"""The birdcage a bandleader is held in: twelve iron bars from a round base to a domed top with a ring. The far half and the near half are two parts, so the prisoner stands between them."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prop import *  # noqa: E402,F403

IRON, IRON_DK, IRON_LT, FLOOR = '#7484b8', '#566499', '#95a6d6', '#4a5688'
CX, R, BASE = 143, 118, 312
m = Prop('cage', 286, 360, 360)
CURVE = [(BASE, R), (200, R), (165, R - 2), (130, R - 14), (102, R - 38), (84, R - 70), (76, 24)]


def bar(a):
    pts = spline([(CX + math.sin(a) * r, y, math.cos(a) * r, 4.4 if y > 90 else 4) for y, r in CURVE], 9)
    m.tube(pts, IRON, 5)


def arc(y, r, thick, colour, near, steps=9):
    """Half a hoop: the near half or the far one."""
    turn = 0 if near else math.pi
    m.tube([(CX + math.sin(turn + a) * r, y, math.cos(turn + a) * r, thick)
            for a in (math.pi * (i / steps - 0.5) * 1.02 for i in range(steps + 1))], colour, 5)


def wall(near, steps=12):
    """Half the base's ring: a curb with a lip, closed at both ends."""
    turn = 0 if near else math.pi
    rows = []
    for i in range(steps + 1):
        a = turn + math.pi * (i / steps - 0.5)
        rows.append([(CX + math.sin(a) * r, y, math.cos(a) * r)
                     for r, y in ((R + 7, 306), (R + 11, 311), (R + 11, 340), (R + 7, 345), (R - 9, 345), (R - 9, 306))])
    m.rings(rows, lambda i, j: (IRON_LT, IRON_LT, IRON, IRON_DK, IRON_DK, IRON_LT)[(j + 5) % 6])


m.part('far')
m.lathe(CX, [(330, 0), (330, R - 6), (344, R - 6), (344, 0)], FLOOR, 18)
wall(False)
arc(192, R + 1, 3.4, IRON_DK, False)
for i in range(6):
    bar(math.pi / 2 + (i + 0.5) * math.pi / 6)
m.part('near')
wall(True)
arc(192, R + 1, 3.4, IRON_LT, True)
for i in range(6):
    bar(-math.pi / 2 + (i + 0.5) * math.pi / 6)
m.lathe(CX, [(58, 0), (59, 9), (66, 17), (72, 30), (79, 32), (84, 26), (84, 0)], lambda i, j: IRON_LT if i < 3 else IRON, 14)
m.ball((CX, 56, 0), 9, IRON_LT, 9, 5)
m.tube([(CX + math.sin(2 * math.pi * i / 14) * 18, 33 - math.cos(2 * math.pi * i / 14) * 18, 0, 5.4) for i in range(14)], IRON, 6, 1.0, True)
finish(m)
