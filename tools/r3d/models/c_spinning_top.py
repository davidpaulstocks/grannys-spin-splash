"""A painted wooden spinning top: striped belly, brass peg."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

RED, BLUE_, YEL, GRN, PEG = '#e8514e', '#4aa4de', '#f5c53c', '#6cc48a', '#d9a63a~gold'
m = Creature('spinning_top').part('body')
m.lathe(128, [(30, 0), (34, 12), (50, 20), (56, 22)], PEG, 10, 0, 1.0)
rows = [(58, 18), (66, 46), (84, 76), (104, 86), (118, 84), (134, 68), (156, 46), (184, 22), (212, 6), (222, 0)]
m.lathe(128, rows, lambda i, j: (BLUE_, BLUE_, RED, RED, YEL, GRN, GRN, BLUE_, BLUE_)[min(i, 8)], 14, 0, 1.0)
m.lathe(128, [(100, 88), (104, 90), (112, 88)], '#fff6e0', 14, 0, 1.0)
m.lathe(128, [(212, 4), (226, 3), (240, 0)], '#7a4a8c', 8, 0, 1.0)
m.ball((96, 92, 60), (12, 16, 6), '#ffffff~wet', 6, 3)
# A grumpy face painted on the red band.
face = Egg((128, 110, 0), (86, 30, 86))
m.eyes(face, ((102, 106), (154, 106)), 11, (0, 2), 0.55)
m.smile(face, 128, 126, 22, -6, '#5c1d2a', 3.2)
m.gape(face, 128, 126, 14, 10, False, 'hit_face')
finish(m)
