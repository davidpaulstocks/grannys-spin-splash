"""Splash Jr (bouncer): a mint horn on a glass capsule of bouncy balls, two grips and a T pump handle."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 183
m = Kit('splashjr', 367, (0.498, 0.054))
MINT, MINT_DK, MINT_LT, OR2 = '#6fcf9f', '#3f9f78', '#aeeac2', '#ee6a35'
BALLS = ['#74cf8c', '#f2694f', '#f6b23f', '#f08a45']

m.moving('swell', CX, 116)
m.horn(CX, [(122, 0, 0, 0), (122, 0, 0, 31), (118, 0, 0, 34), (98, 0, 0, 34), (94, 0, 0, 30), (84, 1, 10, 31), (70, 5, 26, 36), (57, 12, 42, 45),
            (46, 22, 54, 55), (44, 28, 58, 58), (42, 32, 58, 56), (44, 32, 58, 49), (52, 24, 52, 38), (64, 14, 40, 28), (74, 8, 30, 20), (76, 6, 30, 0)],
       lambda i, j: MINT_DK if i in (0, 3) else MINT if i < 8 else MINT_LT if i < 11 else mix(MINT_LT, MINT_DK, (i - 10) / 4), 16)
m.lathe(CX, [(92, 0), (92, 32), (95, 36), (112, 36), (116, 32), (116, 0)], lambda i, j: MINT_LT if i < 2 else MINT, 16)

m.part('hopper')
cap = m.lathe(CX, [(108, 0), (110, 26), (118, 42), (132, 54), (152, 61), (190, 64), (240, 66), (284, 67), (304, 62), (320, 49), (330, 30), (333, 0)],
              lambda i, j: '#eaf6fa' if i < 4 else '#d3eaf2', 18)
SPOTS = [(148, 196), (184, 197), (222, 198), (138, 216), (168, 212), (203, 211), (225, 221), (149, 234), (185, 231), (138, 249), (166, 256),
         (203, 255), (229, 247), (141, 270), (221, 276), (143, 296), (224, 296)]
for k, (x, y) in enumerate(SPOTS):
    m.ball(cap.front(x, y, 7), 16.5, BALLS[(k * 3 + k // 4) % 4], 6, 4)
for k in range(0):
    a = math.pi * (0.64 + 0.12 * k)
    y = 205 + (k * 37) % 85
    r = cap.radius(y) - 7
    m.ball((CX + math.sin(a) * r, y, math.cos(a) * r), 16.5, BALLS[k % 4], 6, 4)
m.ball(cap.front(137, 160, 1), (4, 18, 3), WHITE, 6, 5, 8)

m.part('body')
m.gauge(CX, 150, 74, 28, 52, 14, 20)
m.lathe(CX, [(176, 0), (176, 9), (186, 9), (188, 13), (192, 13), (192, 0)], GOLD_DK, 10, cz=60)
m.lathe(CX, [(276, 0), (276, 22), (280, 26), (312, 26), (318, 22), (318, 0)], lambda i, j: '#f6cf74' if i < 2 else GOLD, 14, cz=46)

m.part('handle')
m.side_lathe(263, [(120, 0), (120, 11), (112, 11), (112, 0)], STEEL, 10, mirror=CX)
m.side_lathe(263, [(114, 0), (114, 19), (111, 21), (104, 21), (101, 18), (99, 16.5), (45, 16.5), (42, 19), (38, 22), (28, 22), (24, 18), (24, 0)],
             lambda i, j: '#f58a52' if i in (1, 2, 8) else OR2, mirror=CX)

m.moving('plunge', CX, 390)
m.lathe(CX, [(270, 0), (270, 11.5), (362, 11.5), (362, 0)], lambda i, j: STEEL if j % 6 < 4 else '#e6eaf2', 12, cz=46)
m.lathe(CX, [(354, 0), (356, 15), (364, 18), (384, 20), (384, 0)], OR2, 12, cz=46)
m.tube(spline([(128, 390, 46, 17), (150, 393, 46, 19), (CX, 397, 46, 21), (216, 393, 46, 19), (238, 390, 46, 17)], 6), OR2, 9)
m.ball((150, 382, 60), (15, 4, 3.5), '#f9a77c', 7, 4, 6)

m.bars(263, 111, 17)
m.ammo()
m.ball((0, 0, 0), 96, lambda i, j: BALLS[((j + i) // 4) % 4], 16, 10)
m.ball((-40, -48, 66), (24, 13, 8), WHITE, 7, 4, -38)
finish(m)
