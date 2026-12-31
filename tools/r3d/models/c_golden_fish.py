"""The golden fish: a fat ice fish cast in gold, all fins and pout. Seen from the side as it darts by, the same on both flanks."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffc93c~gold', '#ffe58c~gold', '#d9952a~gold'
m = Creature('golden_fish').part('body')
rows = []
for x, h, d, y in ((26, 12, 9, 132), (40, 30, 19, 130), (66, 47, 27, 127), (100, 54, 30, 126), (134, 46, 26, 127), (164, 29, 17, 129), (186, 17, 10, 130), (196, 14, 8, 130)):
    rows.append([(x, y - math.cos(2 * math.pi * j / 12) * h, math.sin(2 * math.pi * j / 12) * d) for j in range(12)])
m.rings([[(18, 133, 0)], *rows, [(200, 130, 0)]], lambda i, j: LIT if (i in (4, 6) and j not in (5, 6)) or i < 2 else (EDGE if j in (5, 6) else GOLD_))
for lip in (-1, 1):
    m.ball((20, 133 + lip * 6, 0), (8, 6, 9), EDGE, 8, 4)
fin = lambda pts, col, deep=8: m.plate([(x, y, deep / 2) for x, y in pts], deep, col, 2)
fin([(70, 88), (92, 40), (112, 58), (128, 38), (142, 62), (158, 56), (166, 104), (120, 92)][::-1], EDGE)
fin([(192, 124), (222, 74), (244, 70), (228, 128), (246, 188), (222, 182), (192, 136)][::-1], LIT, 10)
fin([(104, 170), (118, 212), (138, 200), (146, 164)], EDGE)
fin([(150, 156), (166, 184), (178, 172), (176, 144)], EDGE)
for s in (-1, 1):
    m.ball((58, 114, s * 22), (11, 12, 6), WHITE, 9, 5)
    m.ball((56, 115, s * 27), (5.6, 7, 3), INK, 7, 4)
    m.ball((53.6, 112, s * 29.6), 1.9, WHITE, 5, 3)
    m.tube([(98, 142, s * 27, 6), (118, 158, s * 40, 11), (134, 172, s * 46, 5)], LIT, 7, 0.5)
    m.tube([(82, 100, s * 25, 2.6), (90, 126, s * 29, 3), (84, 152, s * 25, 2.6)], EDGE, 5)
finish(m)
