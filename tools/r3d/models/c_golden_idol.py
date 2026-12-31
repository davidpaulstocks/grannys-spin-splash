"""The golden idol, the Jungle's treat: a small smiling gold figure sitting cross-legged under a stepped crown, its hands on its belly. It rocks as it hops."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIGHT, DEEP, CUT = '#ffc93c~gold', '#ffe27a~gold', '#d08c24~gold', '#8a5312'
m = Creature('golden_idol').part('body')
# Seat, crossed legs, belly.
m.box((128, 238, 0), (120, 20, 84), DEEP, 0)
for s in (-1, 1):
    X = lambda d: 128 + s * d
    m.tube([(X(48), 206, 6, 21), (X(38), 217, 34, 19), (X(8), 219, 42, 13)], GOLD_, 6)
    m.ball((X(8), 218, 54), (7, 9, 5), LIGHT, 5, 3)
    m.tube([(X(50), 152, 0, 17), (X(62), 178, 12, 16), (X(40), 192, 34, 14), (X(16), 184, 44, 13)], GOLD_, 6)
    m.tube([(X(60), 172, 8, 18), (X(61), 180, 12, 18)], DEEP, 6)
    for k in range(4):
        m.box((X(12 + k * 3), 174 + k * 7, 55 - k), (16, 6, 7), LIGHT, 0)
m.lathe(128, [(140, 0), (142, 44), (170, 48), (200, 50), (216, 40), (218, 0)], GOLD_, 10, 0, 0.8)
m.lathe(128, [(140, 46), (143, 53), (149, 53), (152, 46)], DEEP, 10, 0, 0.84)
# The head: broad, ears with plugs, a stepped crown.
m.lathe(128, [(56, 40), (62, 54), (96, 60), (126, 56), (142, 40), (145, 0)], GOLD_, 11, 0, 0.82)
m.lathe(128, [(50, 40), (52, 62), (66, 64), (68, 52)], DEEP, 11, 0, 0.84)
m.lathe(128, [(22, 0), (24, 36), (50, 52), (54, 48)], GOLD_, 11, 0, 0.8)
for k in range(5):
    x = 128 + (k - 2) * 23
    z = 38 - abs(k - 2) * 9
    m.box((x, 34 + abs(k - 2) * 4, z), (19, 40 - abs(k - 2) * 5, 14), LIGHT, 0, (-6, (k - 2) * 18, 0))
for k in range(3):
    a = (k - 1) * 0.6
    m.ball((128 + math.sin(a) * 63, 59, math.cos(a) * 53), (6, 6, 4), LIGHT, 5, 2)
for s in (-1, 1):
    X = lambda d: 128 + s * d
    m.ball((X(64), 100, 0), (12, 22, 13), DEEP, 6, 3)
    m.ball((X(66), 116, 8), (12, 12, 11), LIGHT, 6, 3)
    # Eyes shut with laughing, round cheeks.
    m.tube([(X(13), 98, 49, 2.4), (X(18), 91, 48.5, 3.4), (X(27), 89, 45, 3.6), (X(36), 95, 39, 2.4)], CUT, 4)
    m.tube([(X(8), 80, 49, 3), (X(24), 75, 46, 5), (X(40), 80, 37, 3)], LIGHT, 5)
    m.ball((X(34), 113, 38), (11, 9, 7), LIGHT, 6, 3)
m.tube([(128, 84, 47, 5), (128, 100, 53, 7), (128, 107, 54, 10)], LIGHT, 6)
m.tube([(100, 119, 43, 2.4), (114, 129, 47, 4), (128, 132, 48.5, 4.4), (142, 129, 47, 4), (156, 119, 43, 2.4)], CUT, 6)
finish(m)
