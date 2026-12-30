"""Dodgem car: a mint and teal bumper car on a black skirt, a pole and a spark on top. Funfair gang. Our own model."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

MINT_, MINT_DK, SEAT, SKIRT, POLE = '#6ccfae', '#3fa58a', '#5a5f7a', '#2b2f44', '#c3c8d6'
m = Creature('dodgem').part('body')
m.lathe(128, [(196, 98), (214, 118), (230, 122), (240, 112)], SKIRT, 16, 6, 0.62)
m.egg((128, 202, 8), (104, 26, 70), SKIRT, 9, 5)
body = m.egg((128, 168, 8), (92, 42, 62), MINT_, 9, 5)
m.egg((128, 190, 36), (88, 16, 48), MINT_DK, 9, 5)
m.ball((128, 138, -8), (56, 30, 38), SEAT, 9, 5)
m.box((128, 112, -40), (86, 46, 16), SEAT, 0.8)
m.tube([(128, 100, -46, 5), (128, 40, -52, 4)], POLE, 6)
m.part('body')
m.ball((128, 34, -52), (7, 7, 7), '#ffe35c', 7, 4)
for s in (-1, 1):
    m.ball((128 + s * 38, 190, 68), (13, 10, 6), '#ffe35c', 8, 4)
    m.ball((128 + s * 70, 196, 40), (12, 12, 14), '#e8e8f0', 7, 4)
# A fierce face on the nose: two eyes and a mouth plate.
m.eyes(body, ((100, 166), (156, 166)), 12, (0, 1), 0.55, skin=MINT_DK)
m.gape(body, 128, 196, 22, 8, True, 'hit_face')
m.smile(Egg((128, 168, 8), (92, 42, 62)), 128, 198, 20, 3, INK, 3)
m.limb('pole', 128, 100, -46)
finish(m)
