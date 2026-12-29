"""Rubber chicken: a yellow rubber hen with flapping wings, a red comb and a hooked orange bill. Funfair gang. Our own model."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

YEL, YEL_DK, COMB, BILL, SKIN = '#f6cf4a', '#e0a82e', '#e04a3c', '#f08a2b', '#f0a23a'
m = Creature('rubber_chicken').part('body')
body = m.egg((128, 150, 0), (50, 58, 40), YEL, 8, 4)
m.ball((128, 174, 14), (34, 32, 28), '#fbe38a', 8, 4)
m.tube([(128, 190, -16, 10), (104, 218, -38, 12), (84, 238, -56, 11), (66, 240, -60, 4)], YEL_DK, 6)
for s in (-1, 1):
    m.tube([(128 + s * 18, 200, 10, 7), (128 + s * 24, 226, 16, 6), (128 + s * 26, 236, 18, 6)], SKIN, 5)
    for t in (-1, 1):
        m.tube([(128 + s * 26, 236, 18, 5), (128 + s * 26 + t * 12, 246, 34, 3)], SKIN, 4)
m.tube([(128, 112, 6, 15), (128, 92, 14, 14), (128, 78, 16, 13)], YEL, 8)
head = m.egg((128, 70, 20), (30, 28, 30), YEL, 8, 4)
for i, (x, y, r) in enumerate(((128, 40, 10), (116, 46, 8))):
    m.ball((x, y, 20), (r, r * 1.2, 7), COMB, 8, 4)
m.tube([(128, 78, 48, 13), (128, 84, 70, 11), (128, 94, 86, 3)], BILL, 7)
m.ball((128, 98, 56), (8, 12, 7), COMB, 7, 4)
m.eyes(head, ((112, 66), (144, 66)), 9.5, (0, 1), 0.6, skin=YEL_DK)
m.gape(Egg((128, 84, 70), (13, 11, 13)), 128, 90, 8, 6, False, 'hit_face')
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    m.limb(n, 128 + s * 42, 140, 4)
    pts = spline([(36, 144, 4, 16), (68, 116, 10, 20), (104, 80, 14, 18), (122, 48, 16, 9)], 4)
    m.tube([(128 + s * a, b, c, r) for a, b, c, r in pts], YEL, 7, 0.45)
    for i in range(2):
        m.ball((128 + s * (96 + i * 5), 84 - i * 8, 10), (9, 18, 6), YEL_DK, 6, 3)
finish(m)
