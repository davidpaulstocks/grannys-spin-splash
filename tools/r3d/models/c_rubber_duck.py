"""Rubber duck in dark glasses."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

YELLOW, WARM, BEAK, BEAK_DK = '#fbd23f', '#f2b22e', '#f58a34', '#d9662a'
m = Creature('rubber_duck').part('body')
m.egg((128, 184, -6), (72, 60, 88), lambda i, j: WARM if i >= 6 else YELLOW, 14, 8)
m.tube(spline([(128, 170, -66, 34), (128, 146, -92, 22), (128, 122, -108, 9)], 4), YELLOW, 9)
head = m.egg((128, 92, 38), (54, 54, 52), YELLOW, 14, 9)
m.tube([(128, 40, 30, 7), (128, 30, 16, 5)], YELLOW, 6)
m.ball((128, 116, 92), (30, 9, 24), BEAK, 10, 5)
m.ball((128, 126, 88), (24, 7, 19), BEAK_DK, 9, 5)
m.box((128, 88, 90), (22, 7, 7), INK, 1.5)
for s in (-1, 1):
    m.box((128 + s * 26, 90, 84), (40, 29, 9), '#22305a', 6, (0, s * 24, s * 3))
    m.strip((128 + s * 26 - 10, 98, 89.5 + 2), (128 + s * 26 + 3, 80, 89.5 + 2), 6, '#9cc6ea', 0.5)
    m.tube([(128 + s * 45, 86, 78, 4), (128 + s * 54, 84, 40, 4)], INK, 4)
    m.ball((128 + s * 38, 114, 72), (9, 6, 6), '#f7a08a', 7, 4)
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    m.limb(n, 128 + s * 58, 166, 16)
    m.tube(spline([(128 + s * 60, 168, 26, 20), (128 + s * 70, 176, -10, 27), (128 + s * 76, 160, -56, 10)], 5), WARM, 8, 0.5)
finish(m)
