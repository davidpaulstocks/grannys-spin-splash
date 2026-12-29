"""Windup mouse: a blue-grey mouse with big pink ears, a long tail, a gold coin and a brass key in its back."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

FUR, BELLY, PINK_E, TAIL = '#6f78a6', '#ece6ee', '#f2a6b6', '#e89aae'
m = Creature('windup_mouse').part('body')
body = m.egg((118, 140, 0), (66, 80, 58), FUR, 10, 7)
m.ball((112, 158, 34), (40, 52, 28), BELLY, 8, 5)
head = m.egg((92, 84, 12), (40, 36, 38), FUR, 9, 6)
m.ball((58, 94, 30), (14, 12, 14), BELLY, 7, 4)
m.ball((46, 96, 36), (6, 5, 6), '#d77a95', 6, 3)
for s, x, y in ((-1, 74, 36), (1, 112, 34)):
    m.ball((x, y, 4), (24, 26, 8), FUR, 9, 5)
    m.ball((x, y + 1, 9), (17, 19, 6), PINK_E, 8, 4)
m.eyes(head, ((74, 76), (102, 76)), 12, (-2, 1), 0.55)
for dy in (-4, 4, 10):
    m.tube([(52, 98 + dy, 40, 1.2), (20, 92 + dy * 2, 36, 1)], INK, 3)
m.limb('key', 172, 98, -20)
m.tube([(150, 98, -30, 4), (186, 98, -30, 4)], GOLD, 5)
m.ball((196, 82, -30), (12, 12, 5), GOLD, 8, 4)
m.ball((196, 114, -30), (12, 12, 5), GOLD, 8, 4)
m.part('body')
m.tube(spline([(96, 150, 42, 9), (74, 152, 58, 9), (62, 138, 60, 8)], 4), FUR, 6)
m.ball((54, 140, 62), 17, '#f2c548~gold', 8, 5)
m.box((54, 140, 76), (9, 22, 4), '#eab84e~gold', 1)
for s in (-1, 1):
    m.ball((96 + s * 34, 214, 22), (22, 12, 28), BELLY, 7, 4)
m.tube(spline([(158, 196, -30, 7), (196, 214, -26, 5), (214, 224, -20, 4), (232, 214, -18, 3), (244, 226, -18, 2)], 10), TAIL, 5)
finish(m)
