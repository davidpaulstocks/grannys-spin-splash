"""The big gold padlock: a shield of a body with a raised border, three sockets for its gems (`PADLOCK_SOCKETS`), a keyhole, and a shackle that swings open."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prop import *  # noqa: E402,F403

GOLD_B, FIELD, RIM, DEEP, SHACKLE = '#c4a052~gold', '#ab8a42~gold', '#d6bc74~gold', '#4c3320', '#c6a354~gold'
CX = 120
m = Prop('padlock', 240, 320, 320).limb('shackle', 52, 128, -30)
m.tube(spline([(52, 158, -30, 15), (52, 100, -30, 15), (54, 62, -30, 15), (80, 27, -30, 15), (120, 17, -30, 15),
               (160, 27, -30, 15), (186, 62, -30, 15), (188, 100, -30, 15), (188, 132, -30, 15)], 18), SHACKLE, 10)
m.part('body')
HALF = [(120, 116), (196, 116), (209, 118), (217, 124), (222, 136), (232, 196), (233, 232), (230, 250), (222, 270), (208, 286), (190, 299), (168, 308), (145, 313), (120, 315)]
OUT = HALF + [(240 - x, y) for x, y in HALF[-2:0:-1]]


def shrunk(k):
    return [(CX + (x - CX) * k, 216 + (y - 216) * k) for x, y in OUT]


# The shield in rings, back to front: a rounded edge, the border, a step down to the field.
rows = [[(x, y, z) for x, y in shrunk(k)] for k, z in ((0.9, -62), (0.985, -52), (1, -34), (0.985, -8), (0.93, 2), (0.83, 3), (0.8, -4), (0.4, 1))]
rows = [[(CX, 216, -62)], *rows, [(CX, 216, 3)]]
m.rings(rows, lambda i, j: RIM if i in (4, 5) else FIELD if i > 6 else GOLD_B)
for x, y in ((35, 136), (205, 136), (32, 268), (208, 268)):
    m.ball((x, y, 0), (13, 13, 10), RIM, 8, 5)
for x in (71.5, 120, 168):
    m.tube([(x + math.cos(2 * math.pi * i / 12) * 14.5, 167 + math.sin(2 * math.pi * i / 12) * 14.5, 3, 4) for i in range(12)], RIM, 5, 1.0, True)
    m.ball((x, 167, 0), (13, 13, 4), DEEP, 10, 4)
ring = lambda r, z: [(CX + math.sin(2 * math.pi * j / 20) * r, 240 - math.cos(2 * math.pi * j / 20) * r, z) for j in range(20)]  # noqa: E731
m.rings([[(CX, 240, -6)], ring(42, -6), ring(42, 8), ring(37, 13), ring(31, 11), ring(29, 9), [(CX, 240, 10)]],
        lambda i, j: RIM if i in (2, 3) else GOLD_B)
m.part('hole')
m.ball((CX, 230, 10), (11.5, 11.5, 4), '#1f2138', 10, 4)
m.plate([(115, 234, 13), (125, 234, 13), (130, 262, 13), (110, 262, 13)], 5, '#1f2138', 1)
finish(m)
