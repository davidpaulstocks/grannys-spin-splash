"""A yellow rubber chicken in mid-squawk."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

YEL, YEL_DK, COMB, BEAK, LEG = '#f4d046', '#e3b52f', '#e0443e', '#f08a2e', '#e8993a'
m = Creature('rubber_chicken').part('body')
m.ball((128, 152, 0), (52, 62, 44), YEL, 10, 6)
m.ball((128, 178, 4), (30, 34, 40), YEL_DK, 10, 6)
m.tube(spline([(128, 118, 0, 20), (122, 86, 6, 15), (130, 62, 10, 12)], 6), YEL, 9)
head = m.egg((132, 50, 10), (27, 25, 24), YEL, 10, 6)
for i, (x, y) in enumerate(((120, 24), (132, 20), (144, 26))):
    m.ball((x, y, 8), (9, 13, 8), COMB, 7, 4)
m.ball((140, 78, 16), (9, 16, 8), COMB, 7, 4)
m.box((154, 56, 28), (28, 12, 20), BEAK, 3, (0, 0, 8))
m.part('ok_face')
m.box((152, 64, 28), (26, 7, 18), '#cf6a1e', 2, (0, 0, 8))
m.part('body')
m.eyes(head, [(122, 46), (142, 46)], 8, look=(1, 1))
m.part('ok_face')
m.box((122, 35, 30), (16, 4, 3), INK, 1, (0, 0, 20))
m.part('body')
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    m.limb(n, 128 + s * 40, 138, 6)
    m.ball((128 + s * 66, 140, 6), (30, 12, 14), YEL_DK, 8, 4, turn=s * 40)
    m.ball((128 + s * 84, 128, 6), (14, 6, 8), YEL, 6, 3, turn=s * 40)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 20, 196, 4)
    m.tube(spline([(128 + s * 20, 196, 4, 6), (128 + s * 30, 220, 10, 5), (128 + s * 38, 236, 16, 5)], 4), LEG, 6)
    m.box((128 + s * 40, 242, 24), (34, 7, 26), LEG, 2.5, (0, s * 10, 0))
finish(m)
