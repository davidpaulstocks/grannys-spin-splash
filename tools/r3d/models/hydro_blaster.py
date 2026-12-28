"""Hydro Blaster (wide): a white horn on a globe of water, two orange grips and a pull ring."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

CX = 163.5
m = Model('hydro_blaster', 327, (0.5, 0.035))
SHELL, SHELL_DK, OR_LT = '#f4f4f1', '#c9cede', '#f9a45c'

m.part('barrel')
m.horn(CX, [(110, 0, 0, 0), (110, 0, 0, 30), (92, 0, 8, 32), (78, 3, 22, 40), (66, 10, 40, 51), (56, 18, 56, 60), (54, 24, 62, 66), (52, 29, 62, 66),
            (51, 31, 62, 62), (52, 29, 62, 57), (58, 20, 54, 44), (70, 10, 40, 30), (80, 6, 30, 18), (82, 4, 30, 0)],
       lambda i, j: BLUE if 5 <= i <= 8 else SHELL if i < 5 else '#fbfbf8' if i == 9 else mix(SHELL, SHELL_DK, (i - 9) / 4), 22)
m.lathe(CX, [(89, 0), (89, 32), (93, 36), (116, 37), (122, 33), (122, 0)], lambda i, j: '#7cc0e4' if i < 2 else BLUE, 20)

m.part('hopper')
rows = [(180 - math.cos(math.pi * i / 12) * 65, math.sin(math.pi * i / 12) * 65 if 0 < i < 12 else 0) for i in range(13)]
globe = m.lathe(CX, rows, lambda i, j: GLASS if i < 4 else '#a9dcf4' if i == 4 else WATER if i < 8 else WATER_DK, 22, cz=6)
m.bubbles(globe, [(140, 195, 7), (194, 188, 5.5), (189, 169, 7), (177, 217, 6), (130, 213, 4), (178, 171, 4), (142, 179, 3), (182, 207, 2.6),
                  (210, 179, 2.6), (206, 194, 2.6), (120, 183, 2.6)], '#c4ebfb', WHITE)
m.ball(globe.front(127, 134, 1.5), (6, 15, 3), WHITE, 7, 5, 34)
m.ball(globe.front(112, 160, 1), (3, 8, 2.4), WHITE, 6, 4, 14)

m.part('body')
m.lathe(CX, [(232, 0), (232, 37), (240, 39), (306, 41), (306, 0)], lambda i, j: SHELL if j not in (5, 6, 17, 16) else SHELL_DK, 22)
m.lathe(CX, [(238, 0), (238, 22), (242, 26), (254, 26), (260, 21), (260, 0)], lambda i, j: '#f6cf74' if i < 2 else GOLD, 18, cz=24)
m.lathe(CX, [(297, 0), (297, 42), (302, 45), (344, 45), (354, 39), (360, 28), (360, 0)], lambda i, j: '#7cc0e4' if i < 2 else BLUE if i == 2 else BLUE_DK, 24)

m.part('handle')
m.side_lathe(287, [(127, 0), (127, 16), (124, 18), (119, 18), (116, 15), (116, 0)], BLUE_DK, mirror=CX)
m.side_lathe(287, [(118, 0), (118, 14), (104, 14.5), (102, 13), (100, 14.5), (90, 14.5), (88, 13), (86, 14.5), (58, 14.5), (55, 17), (51, 19.5), (44, 19.5), (40, 15), (40, 0)],
             lambda i, j: ORANGE_DK if i in (2, 3, 5, 6) else OR_LT if i in (9, 10) else ORANGE, mirror=CX)

m.part('trigger')
m.lathe(CX, [(350, 0), (350, 14), (368, 14), (368, 0)], STEEL, 12)
m.lathe(CX, [(357, 0), (357, 14), (361, 18), (378, 18), (383, 14), (383, 0)], lambda i, j: OR_LT if i < 2 else ORANGE, 16)
n = 20
m.tube([(CX + math.sin(2 * math.pi * i / n) * 43, 396 - math.cos(2 * math.pi * i / n) * 29, -math.cos(2 * math.pi * i / n) * -4, 9.5)
        for i in range(n)], ORANGE, 8, loop=True)

m.point('grip', CX, 287)
m.point('grip_l', 80, 287)
m.point('grip_r', 247, 287)
finish(m)
