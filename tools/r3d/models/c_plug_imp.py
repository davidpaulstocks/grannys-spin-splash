"""Spark plug imp: a white plug with brass prongs, arms folded, a wavy cord. Funfair gang. Our own model."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CER, CER_DK, BRASS, CORD = '#f1eadb', '#d8cfba', '#d9a640~gold', '#9a8f7a'
m = Creature('plug_imp').part('body')
m.tube([(128, 232, -10, 6), (150, 244, -20, 5), (176, 250, -30, 5), (206, 238, -30, 4)], CORD, 6)
body = m.egg((128, 170, 0), (56, 62, 40), CER, 12, 7)
m.egg((128, 126, 0), (46, 24, 34), CER_DK, 12, 5)
for s in (-1, 1):
    m.box((128 + s * 24, 80, 0), (12, 60, 8), BRASS, 2)
m.box((128, 118, 0), (66, 14, 14), BRASS, 2)
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 54, 168, 20)
    m.tube([(128 + s * 52, 170, 20, 10), (128 + s * 66, 196, 30, 9), (128 + s * 36, 204, 50, 9), (128 + s * 6, 192, 56, 9)], CER_DK, 6)
    m.ball((128 + s * 6, 192, 60), (11, 10, 9), CER, 7, 4)
for s in (-1, 1):
    m.tube([(128 + s * 24, 224, 10, 8), (128 + s * 26, 242, 16, 8)], CER_DK, 5)
    m.ball((128 + s * 26, 248, 28), (20, 10, 24), '#5a5f7a', 7, 4)
m.eyes(body, ((106, 160), (150, 160)), 13, (0, 1), 0.55, skin=CER_DK)
m.smile(body, 128, 196, 22, 6, INK, 3)
m.gape(body, 128, 196, 18, 12, True, 'hit_face')
finish(m)
