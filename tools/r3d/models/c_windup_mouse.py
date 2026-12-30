"""A slate-grey clockwork mouse holding a gold coin, key turning in its back."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

FUR, DK, PINKY, BELLY = '#6f7595', '#565c7c', '#f2a7b8', '#f4eee2'
m = Creature('windup_mouse').part('body')
m.ball((112, 148, 0), (60, 66, 52), FUR, 10, 7)
m.ball((106, 164, 34), (38, 46, 22), BELLY, 8, 5)
head = m.egg((96, 92, 16), (46, 40, 42), FUR, 10, 7)
m.ball((72, 62, 4), (22, 22, 7), DK, 7, 5)
m.ball((72, 62, 9), (14, 14, 5), PINKY, 6, 4)
m.ball((130, 58, 2), (26, 26, 7), DK, 7, 5)
m.ball((130, 58, 7), (17, 17, 5), PINKY, 6, 4)
m.ball((56, 110, 40), (9, 8, 8), PINKY, 6, 4)
for dy in (-8, 0, 8):
    m.tube([(58, 108 + dy / 2, 38, 1.4), (18, 104 + dy * 2, 34, 1.2)], '#e9e4d8', 3)
m.eyes(head, ((82, 86), (112, 82)), 8, (-1, 2), 0.55)
m.smile(head, 94, 106, 10, 3, '#5c1d2a', 2.2)
m.gape(head, 94, 108, 8, 7, False, 'hit_face')
# The coin held in front.
m.lathe(70, [(150, 21), (150, 21), (155, 21)], GOLD, 10, 52, 0.3)
m.limb('key', 176, 104, -20)
m.tube([(168, 112, -20, 4), (190, 100, -20, 4)], GOLD_DK, 5)
m.ball((196, 94, -20), (14, 16, 4), GOLD, 6, 4)
m.ball((202, 76, -20), (13, 14, 4), GOLD, 6, 4)
m.limb('tail', 160, 204, -10)
m.tube(spline([(160, 204, -10, 4.5), (198, 214, -10, 4), (226, 200, -10, 3), (254, 214, -10, 2.2)], 6), PINKY, 4)
for s in (-1, 1):
    m.ball((84 + s * 22, 216, 20), (18, 9, 22), PINKY, 7, 4)
finish(m)
