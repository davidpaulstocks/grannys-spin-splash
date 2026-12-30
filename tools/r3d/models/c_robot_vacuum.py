"""A blue robot vacuum with a gold coin on its back and a thief's scowl."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

BODY, BODY_DK, TOP, COIN = '#3c78b4', '#2a5a8c', '#4f8fcb', '#eab84e~gold'
m = Creature('robot_vacuum').part('body')
disc = m.egg((128, 148, 0), (112, 76, 36), BODY, 10, 6)
m.tube([(128 + math.cos(a) * 112, 148 + math.sin(a) * 76, 6, 5) for a in [i * math.pi / 14 for i in range(28)]], BODY_DK, 7, 1.0, True)
m.ball((128, 148, 12), (96, 62, 22), TOP, 10, 6)
m.ball((128, 112, 20), (20, 4, 6), '#a9c9e8', 8, 3)
m.ball((128, 128, 22), (26, 26, 6), COIN, 10, 4)
m.ball((128, 128, 27), (20, 20, 3), '#f6d27a~gold', 10, 3)
m.eyes(disc, [(100, 160), (156, 160)], 9, look=(0, 1), skin=BODY_DK)
m.part('ok_face')
m.tube(spline([(106, 184, 20, 2.4), (128, 190, 22, 2.4), (150, 184, 20, 2.4)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(106, 188, 20, 2.4), (128, 182, 22, 2.4), (150, 188, 20, 2.4)], 4), INK, 4)
m.part('body')
for s in (-1, 1):
    m.limb('brush_' + ('l' if s < 0 else 'r'), 128 + s * 76, 204, 12)
    m.ball((128 + s * 78, 208, 14), (16, 8, 8), '#d9d9de', 8, 4)
finish(m)
