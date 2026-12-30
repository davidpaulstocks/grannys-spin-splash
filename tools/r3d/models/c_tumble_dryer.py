"""A creamy tumble dryer whose porthole glows with an angry grin."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CAB, CAB_DK, RING, GLOW, GLOW_DK = '#eeeae0', '#cbc6b8', '#a9b1bf~gold', '#e98a3a', '#b9561f'
m = Creature('tumble_dryer').part('body')
m.box((128, 146, 0), (124, 190, 74), CAB, 12)
m.box((128, 58, 6), (116, 14, 62), CAB_DK, 3)
for i, x in enumerate((84, 108)):
    m.ball((x, 68, 40), (8, 8, 5), RING, 8, 4)
m.box((152, 66, 40), (28, 6, 4), INK, 1)
m.ball((128, 150, 38), (56, 56, 12), RING, 10, 6)
glass = m.egg((128, 150, 40), (46, 46, 14), GLOW, 10, 6)
m.eyes(glass, [(108, 140), (148, 140)], 11, look=(1, 1), skin=GLOW_DK)
m.part('ok_face')
m.gape(glass, 128, 168, 22, 9, teeth=True)
m.part('hit_face')
m.tube(spline([(108, 172, 52, 2.6), (128, 164, 54, 2.6), (150, 172, 52, 2.6)], 4), INK, 4)
m.part('body')
for s in (-1, 1):
    m.limb('hose_' + ('l' if s < 0 else 'r'), 128 + s * 62, 130, 0)
    m.tube(spline([(128 + s * 62, 130, 0, 5), (128 + s * 84, 148, 8, 5), (128 + s * 90, 176, 12, 5)], 5), STEEL_DK, 6)
    m.ball((128 + s * 90, 180, 12), 8, STEEL, 7, 4)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 44, 226, 0)
    m.tube([(128 + s * 44, 236, 0, 5), (128 + s * 46, 248, 4, 5)], INK, 5)
    m.ball((128 + s * 46, 254, 6), (12, 9, 12), '#555b6e', 8, 4)
finish(m)
