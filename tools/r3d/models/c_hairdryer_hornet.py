"""Hairdryer hornet: a striped bee with a hairdryer for a head, glass wings and a plug-lead tail."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

YEL, BLK, NOZ, WING = '#f2c23e', '#272337', '#d96a2c', '#dcecf4'
m = Creature('hairdryer_hornet').part('body')
# Striped body, built from stacked rings down a slanting line.
for i, (y, r, c) in enumerate(((100, 34, YEL), (122, 36, BLK), (144, 34, YEL), (166, 30, BLK), (186, 24, YEL))):
    m.ball((104 + i * 2, y, 0), (r, 13, r * 0.9), c, 12, 5)
# The hairdryer head: a fat barrel pointing right, with a spiral nozzle.
m.tube([(104, 78, 0, 36), (150, 76, 2, 38), (170, 76, 4, 34)], YEL, 12)
m.tube([(170, 76, 4, 32), (198, 76, 6, 34), (222, 76, 8, 30)], NOZ, 12)
m.ball((226, 76, 8), (6, 28, 28), '#7a2e1c', 10, 6)
m.ball((226, 76, 12), (4, 18, 18), NOZ, 9, 5)
m.part('ok_face')
m.ball((120, 66, 36), (9, 11, 5), WHITE, 7, 4)
m.ball((123, 67, 40), (4, 6, 3), INK, 5, 3)
m.part('hit_face')
m.tube([(112, 58, 38, 2), (128, 74, 38, 2)], INK, 4)
m.tube([(112, 74, 38, 2), (128, 58, 38, 2)], INK, 4)
m.part('body')
for s, n in ((1, 'wing_r'), (-1, 'wing_l')):
    m.limb(n, 104 + s * 8, 96, -14)
    m.ball((104 - 38, 56, -26), (34, 24, 5), WING, 10, 5, 0.5) if s < 0 else m.ball((104 + 30, 40, -26), (28, 20, 5), WING, 10, 5)
for s in (-1, 1):
    m.tube([(104 + s * 12, 196, 4, 4), (104 + s * 24, 220, 12, 3.4), (104 + s * 30, 240, 20, 3)], BLK, 4)
m.tube(spline([(96, 196, -4, 3), (60, 214, -10, 3), (40, 200, -10, 3), (26, 214, -8, 3)], 8), BLK, 4)
finish(m)
