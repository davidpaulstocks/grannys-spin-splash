"""The golden lamp: a fat oil lamp of polished gold with a long spout, a curled handle, a jewelled lid and a turquoise band. It spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE, TEAL, GEM = '#ffc93c~gold', '#ffe07a~gold', '#c98a2c~gold', '#22b8b0', '#ff5a6e~wet'
m = Creature('golden_lamp').part('body')
# Foot, belly, neck and lid in one turned piece.
m.lathe(134, [(206, 0), (206, 34), (200, 36), (194, 30), (188, 15), (180, 16), (172, 40), (158, 58), (142, 62), (132, 62), (124, 58), (114, 44), (108, 34), (104, 36), (98, 36), (92, 28), (80, 17), (70, 8), (66, 0)],
        lambda i, j: EDGE if i in (2, 4, 12, 14) else (TEAL if i == 8 else (LIT if i in (1, 9, 13) else GOLD_)), 14, 0, 0.8)
m.ball((134, 60, 0), (8, 9, 8), GEM, 8, 5)
# The spout: out of the belly, up, and a lip.
m.tube(spline([(92, 160, 0, 24), (62, 152, 0, 17), (40, 130, 0, 12), (24, 108, 0, 10), (14, 98, 0, 13)], 7), GOLD_, 9, 0.86)
m.ball((13, 96, 0), (10, 6, 9), '#6b4320', 8, 4)
# The handle: a loop with a curl under it.
m.tube(spline([(184, 158, 0, 8), (212, 160, 0, 8), (238, 136, 0, 8), (232, 104, 0, 8), (206, 98, 0, 8), (196, 116, 0, 8), (208, 126, 0, 4)], 14), GOLD_, 7)
# Jewels round the band.
for k in range(8):
    a = math.pi * 2 * k / 8
    m.ball((134 + math.sin(a) * 62, 137, math.cos(a) * 49.6), (6, 6, 6), GEM if k % 2 else LIT, 6, 4)
finish(m)
