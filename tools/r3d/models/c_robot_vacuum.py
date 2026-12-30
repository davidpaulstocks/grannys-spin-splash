"""A round blue robot vacuum with a gold coin on its back."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

BODY, TOP, RIM = '#5f94cf', '#4e7fc0', '#3b5f9e'
m = Creature('robot_vacuum').part('body')
m.lathe(128, [(106, 0), (100, 52), (98, 96), (118, 116), (146, 118), (164, 112), (170, 90), (172, 60), (168, 0)], BODY, 18, 0, 0.92)
m.lathe(128, [(100, 50), (98, 86), (104, 100), (112, 108)], TOP, 18, 0, 0.9)
m.lathe(128, [(112, 120), (114, 126), (162, 126), (164, 118)], RIM, 18, 0, 0.94)
m.lathe(128, [(96, 22), (92, 30), (92, 36), (96, 36)], GOLD, 14, 0, 0.5)
m.lathe(128, [(94, 18), (94, 18)], GOLD, 14, 0, 0.5)
m.ball((128, 96, 0), (30, 7, 28), GOLD, 14, 4)
m.ball((88, 138, 58), (18, 8, 5), '#dde6f4', 6, 3)
# A pair of sleepy eyes on the front.
face = Egg((128, 138, 24), (74, 26, 58))
m.eyes(face, ((110, 140), (146, 140)), 9, (0, 2), 0.5, RIM)
m.gape(face, 128, 154, 12, 6, False, 'hit_face')
for k in range(5):
    x = 70 + k * 29
    m.tube([(x, 168, 20, 3), (x + (k - 2) * 4, 188, 30, 2.5)], '#2f3c5e', 4)
finish(m)
