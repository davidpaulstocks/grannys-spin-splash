"""The fluffy cloud: a fat summer cloud drifting low over the pass, asleep with his cheeks pink and a drip on his nose. The same back and front."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

PUFF, PUFF_DK, PUFF_LT, BLUE = '#f4f8ff', '#c3d7f0', '#ffffff', '#8fb8e6'
m = Creature('fluffy_cloud').part('body')
face = m.egg((128, 138, 0), (70, 52, 50), PUFF, 12, 7)
for x, y, z, r, c in ((66, 152, 6, 40, PUFF), (190, 150, 6, 42, PUFF), (92, 104, -4, 40, PUFF_LT), (140, 84, -6, 44, PUFF_LT), (184, 110, -8, 34, PUFF_LT), (30, 168, 0, 24, PUFF), (228, 168, 0, 24, PUFF)):
    m.ball((x, y, z), (r, r * 0.92, r * 0.9), c, 9, 5)
for x, r in ((56, 26), (92, 32), (134, 34), (174, 30), (208, 24)):  # its flat blue underside
    m.ball((x, 180, 4), (r, 15, r * 0.95), PUFF_DK, 8, 3)
for s in (-1, 1):
    m.ball(face.front(128 + s * 38, 150, -3), (12, 8, 5), '#ffb3c0', 8, 4)
eyes = [(108, 130), (148, 130)]
m.eyes(face, eyes, 12, look=(0, 2))
m.gape(face, 128, 158, 15, 11)
m.part('body')
for x, y in ((78, 214), (120, 226), (164, 216), (198, 208)):  # rain under it
    m.lathe(x, [(y - 14, 0), (y - 4, 4.4), (y + 3, 6), (y + 8, 3.6), (y + 10, 0)], BLUE + '~wet', 5, 6)
finish(m)
