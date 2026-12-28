"""The Squirter (triple): a fat pink sling with gold collars and a dial, on a jar of water with a foot pump."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

CX = 175
m = Model('squirter', 350, (0.5, 0.151))
PINK_LT = '#f79dbb'

m.part('fork')
for s in (-1, 1):
    x = lambda v: CX + s * (CX - v)  # noqa: B023,E731
    m.tube(spline([(x(83), 62, 0, 26), (x(83), 92, 0, 27), (x(92), 127, 0, 28), (x(114), 156, 0, 29), (x(145), 173, 0, 30),
                   (x(176), 180, 0, 31)], 9), PINK, 11)
    m.lathe(x(83), [(6, 0), (8, 15), (14, 24), (24, 27), (40, 27), (40, 0)], lambda i, j: PINK_LT if i < 2 else PINK, 16)
    m.lathe(x(83), [(31, 0), (31, 30), (35, 34), (64, 34), (69, 30), (69, 0)], lambda i, j: '#f6cf74' if i < 2 else GOLD, 24, ribs=0.05)
    m.ball((x(83) - 10, 92, 24.5), (4, 17, 3), PINK_LT, 6, 5, -4 * s)

m.part('body')
m.lathe(CX, [(168, 0), (168, 30), (176, 46), (190, 47), (206, 41), (226, 39), (226, 0)], PINK, 18)
m.lathe(CX, [(216, 0), (216, 41), (221, 45), (250, 45), (256, 40), (256, 0)], lambda i, j: '#f6cf74' if i < 2 else GOLD, 28, ribs=0.05)
m.gauge(CX, 181, 53, 27, 42, deep=16)
jar = m.lathe(CX, [(252, 0), (252, 35), (262, 45), (278, 53), (292, 55), (300, 55), (360, 55), (400, 55), (416, 50), (426, 38), (426, 0)],
              lambda i, j: GLASS if i < 4 else '#a9dcf4' if i == 4 else WATER if i == 5 else WATER_DK, 24)
m.bubbles(jar, [(191, 326, 9), (164, 353, 7), (194, 377, 5), (184, 341, 3.5), (170, 314, 3), (155, 323, 3), (207, 313, 3.5),
                (197, 299, 7), (184, 303, 4), (174, 371, 2.8)], '#bfe6f8', WHITE)
m.ball(jar.front(138, 272, 1), (5, 13, 3), WHITE, 6, 5, 14)
m.ball(jar.front(136, 330, 1), (3.5, 24, 3), '#c9ecfa', 6, 5, 2)

m.part('trigger')
FOOT = [(145, 402), (205, 402), (212, 420), (219, 458), (214, 474), (201, 479), (149, 479), (136, 474), (131, 458), (138, 420)]
m.plate([(x, y, 66 + (y - 402) * 0.2) for x, y in FOOT], 70, BLUE, 4)
PAD = [(153, 401), (197, 401), (203, 412), (209, 446), (202, 457), (148, 457), (141, 446), (147, 412)]
m.plate([(x, y, 76 + (y - 402) * 0.12) for x, y in PAD], 22, NAVY, 4)
m.ball((160, 420, 77), (3, 11, 2), '#7fa6d8', 6, 4, 6)

m.point('grip', CX, 360)
m.point('grip_l', 126, 355)
m.point('grip_r', 224, 355)
m.point('tie_l', 0.204 * 350, 0.064 * PIC_H)
m.point('tie_r', 0.796 * 350, 0.066 * PIC_H)
finish(m)
