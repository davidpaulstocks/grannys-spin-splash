"""Slime Slinger (puddle): a spring-loaded orange bowl of slime between two grips, with a pull knob below."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 168.5
m = Kit('slime_slinger', 338, (0.499, 0.089))
SLIME, SLIME_DK, SLIME_LT, OR_LT = '#86d63c', '#5fb32a', '#c2f07c', '#f9a45c'

m.moving('ride_seat', CX, 252)
# The bowl leans to the eye: rings of (y, z, tilt, radius) about its own axis.
T = 62
def bowl(rows):  # noqa: E302
    t = math.radians(T)
    return [(72 - h * math.cos(t), h * math.sin(t), T, r) for h, r in rows]
m.horn(CX, bowl([(-50, 0), (-48, 22), (-38, 42), (-18, 57), (2, 63), (7, 62), (7, 57), (0, 54), (-8, 50), (-8, 0)]),
       lambda i, j: ORANGE_DK if i in (0, 7, 8) else OR_LT if i in (4, 5) else ORANGE, 18)
m.horn(CX, bowl([(-10, 0), (-6, 51), (5, 54), (12, 47), (17, 30), (19, 0)]), lambda i, j: SLIME_LT if i > 3 else SLIME, 16)
m.ball((CX - 14, 58, 19), (15, 6, 4), '#e2fbb4', 7, 4, -14)
m.ball((CX + 20, 78, 27), (5, 4, 4), '#e2fbb4', 6, 4)
t = math.radians(T)
for a, h, r in ((-0.95, 42, 8), (-0.45, 14, 7.5), (0.42, 5, 8), (0.9, 30, 7.5)):
    # Over the lip and down.
    def lip(rad, up, a=a):
        return (CX + math.sin(a) * rad, 72 - up * math.cos(t) + math.cos(a) * rad * math.sin(t),
                up * math.sin(t) + math.cos(a) * rad * math.cos(t))
    x, y, z = lip(66, 2)
    m.tube(spline([(*lip(47, 9), r * 1.3), (*lip(59, 10), r * 1.2), (x, y, z, r), (x, y + h * 0.5, z + 1, r * 0.72), (x, y + h, z + 1, r * 0.95)], 4),
           SLIME, 5)
m.lathe(CX, [(108, 0), (108, 13), (112, 16), (130, 16), (134, 13), (134, 0)], lambda i, j: OR_LT if i < 2 else ORANGE, 14)

m.part('barrel')
m.lathe(CX, [(130, 0), (130, 9.5), (345, 9.5), (345, 0)], lambda i, j: STEEL if j % 6 < 4 else '#e6eaf2', 12)
turns, per = 5, 7
m.moving('squash', CX, 252)
m.tube([(CX + math.sin(2 * math.pi * i / per) * 23, 142 + i / (turns * per) * 98, math.cos(2 * math.pi * i / per) * 24, 3.2)
        for i in range(turns * per + 1)], '#4f7fc4', 4)
m.part('barrel')
m.lathe(CX, [(232, 0), (232, 24), (236, 28), (256, 28), (264, 20), (264, 0)], NAVY, 14)

m.part('body')
for s in (-1, 1):
    m.box((CX + s * 38, 262, 0), (17, 80, 40), ORANGE, 4)
    m.ball((CX + s * 38, 234, 20), 3.4, ORANGE_DK, 6, 4)
    m.ball((CX + s * 38, 288, 20), 3.4, ORANGE_DK, 6, 4)
    m.ball((CX + s * 49, 298, 0), (6, 7, 7), STEEL, 7, 5)
m.box((CX, 301, 0), (95, 42, 52), ORANGE, 6)
m.box((CX, 281, 6), (52, 26, 52), OR_LT, 6)
m.gauge(CX, 280, 35, 9.5, 48, 12, 5)
m.lathe(CX, [(300, 0), (300, 17), (304, 21), (322, 20), (328, 15), (328, 0)], lambda i, j: ORANGE_DK if i > 3 else ORANGE, 14, cz=8)

m.part('handle')
m.side_lathe(266, [(124, 0), (124, 17), (121, 20), (112, 20), (109, 17), (109, 0)], '#58b4c9', mirror=CX)
m.side_lathe(266, [(110, 0), (110, 15), (104, 17), (70, 18.5), (42, 17), (35, 20), (30, 23), (22, 23), (17, 18), (17, 0)],
             lambda i, j: OR_LT if 4 <= i <= 6 else ORANGE, mirror=CX)
m.side_lathe(266, [(20, 0), (20, 15), (12, 14), (7, 8), (6, 0)], '#58b4c9', mirror=CX)

m.moving('plunge', CX, 398)
m.lathe(CX, [(300, 0), (300, 9.5), (345, 9.5), (345, 0)], STEEL, 8)
m.lathe(CX, [(338, 0), (338, 19), (342, 22), (356, 22), (362, 18), (362, 0)], '#58b4c9', 16)
m.ball((CX, 398, 0), (44, 44, 44), ORANGE, 14, 8)
m.lathe(CX, [(352, 0), (352, 17), (366, 24), (366, 0)], ORANGE, 14)
for k in range(-2, 3):
    a = math.pi * k / 4
    m.ball((CX + math.sin(a) * 38, 381, math.cos(a) * 38), (4.5 if abs(math.sin(a)) < 0.9 else 5, 12, 5), ORANGE_DK, 6, 4)

m.bars(266, 98, 18)
m.ammo()
m.ball((0, 0, 0), (98, 92, 96), lambda i, j: SLIME_LT if i > 6 else SLIME if i > 2 else SLIME_DK, 11, 7)
for x, y, z, r in ((-52, 62, 24, 40), (8, 78, 34, 44), (58, 58, 4, 36)):
    m.tube([(x, y * .5, z, r), (x * 1.1, y, z, r * .8), (x * 1.2, y + 64, z, r * .46)], SLIME, 5)
m.eye((-32, -24, 82), 27, (.3, -.2))
m.eye((36, -30, 80), 20, (-.3, -.2))
m.ball((2, 26, 92), (26, 12, 8), '#2f6b1c', 9, 5)
m.ball((-50, -58, 52), (16, 8, 6), '#e2fbb4', 5, 3, -40)
finish(m)
