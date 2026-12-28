"""Bubble Blitz (rapid): two rainbow bubble wands on a pump cap over a bottle of pink suds."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 170
m = Kit('bubble_blitz', 340, (0.496, 0.199))
LILAC, SUDS, SUDS_DK, FOAM = '#ead2f1', '#f38abd', '#e56aa8', '#fbe6f4'
HOOP = ['#ee86c0', '#c79ae2', '#9aa7e6', '#8fd0e6', '#a6e3cf', '#f3e59a', '#f6c7a8', '#f29ac6']
FILM = ['#f8f4ee', '#e6f4f3', '#f7e6f2', '#e9edfa', '#faf3dc', '#e1f2f6']

m.part('wands')
for s in (-1, 1):
    hx = CX + s * 85
    n = 18
    m.tube([(hx + math.sin(2 * math.pi * i / n) * 67, 79 - math.cos(2 * math.pi * i / n) * 68, 0, 10.5) for i in range(n)],
           lambda i, j, s=s: HOOP[int((((i if s > 0 else -1 - i)) % 18) / 18 * 8)], 6, loop=True)
    film = []
    for r, z in ((0, 9), (22, 8), (43, 5.5), (60, 0), (43, -5.5), (22, -8), (0, -9)):
        film.append([(hx, 79, z)] if r == 0 else
                    [(hx + math.sin(2 * math.pi * j / 12) * r, 79 - math.cos(2 * math.pi * j / 12) * r, z) for j in range(12)])
    m.rings(film, lambda i, j: FILM[(j // 3 + min(i, 5 - i) * 2) % 6])
    m.ball((hx - 27, 50, 8), (13, 5, 2.4), WHITE, 7, 4, -40)
    m.ball((hx - 38, 70, 6), (3.5, 6, 2.4), WHITE, 6, 4, 10)
    m.ball((hx + 28, 112, 7), (11, 4, 2.4), WHITE, 7, 4, -38)
    m.tube(spline([(CX + s * 86, 146, 0, 11), (CX + s * 85, 168, 0, 11), (CX + s * 74, 192, 0, 11), (CX + s * 52, 205, 0, 11),
                   (CX + s * 22, 208, 0, 11)], 6), PINK, 8)
m.part('body')
m.tube(spline([(CX - 24, 79, 0, 15), (CX - 10, 79, 0, 12), (CX + 10, 79, 0, 12), (CX + 24, 79, 0, 15)], 4), '#a5dfe0', 9)

m.part('trigger')
m.lathe(CX, [(184, 0), (184, 26), (188, 30), (222, 30), (222, 0)], lambda i, j: '#93cdea' if i < 2 else BLUE, 14)
m.lathe(CX, [(219, 0), (219, 38), (223, 42), (245, 42), (250, 38), (250, 0)], lambda i, j: '#7cc0e4' if i < 2 else BLUE, 18, ribs=0.05)

m.moving('swell', CX, 448)
b = m.lathe(CX, [(246, 0), (246, 30), (254, 44), (268, 55), (284, 60), (296, 60), (318, 57), (345, 54), (368, 56), (400, 60),
                 (428, 60), (441, 54), (448, 42), (448, 0)],
            lambda i, j: LILAC if i < 4 else FOAM if i == 4 else SUDS if i < 9 else SUDS_DK if i < 11 else LILAC, 16, depth=0.85)
for j in range(7):
    a = -1.45 + j * 0.48
    m.ball((CX + math.sin(a) * 57, 288 + (j % 3) * 3, math.cos(a) * 57 * 0.85), 7 + (j * 5 % 4) * 1.4, FOAM, 7, 5)
m.tube([(*b.front(170, 254)[:2], b.front(170, 254)[2] - 1, 4), (*b.front(170, 280)[:2], b.front(170, 280)[2] - 1, 4)], '#c98ad0', 6)
m.tube([(*b.front(x, y)[:2], b.front(x, y)[2] - 1.5, 4) for x, y in ((172, 304), (175, 340), (182, 375), (193, 418))], '#d774c4', 6)
m.bubbles(b, [(146, 394, 13), (175, 371, 10), (153, 352, 6.5), (156, 319, 4), (188, 322, 3.5), (171, 405, 3.5)], '#f9c4e2', WHITE)
m.ball(b.front(127, 330, 1), (4, 22, 3), '#fbd3ea', 6, 5, 4)

m.part('handle')
m.tube([(*b.front(x, y, -2), r) for x, y, r in ((216, 312, 11), (214, 335, 14), (213, 358, 14), (216, 380, 14), (219, 396, 11))], BLUE_DK, 9)
for y in (328, 346, 364, 382):
    p = b.front(214, y, -14)
    m.ball((p[0] - 1, y, p[2] - 1), (8, 3.4, 5), '#7cc0e4', 7, 4)

m.point('tie_l', 0.109 * 340, 0.091 * PIC_H)
m.point('tie_r', 0.883 * 340, 0.087 * PIC_H)
m.cradle(352, 55)
m.ammo()
m.ball((0, 0, 0), 96, lambda i, j: FILM[(j // 2 + min(i, 8 - i) * 2) % 6], 16, 10)
m.ball((84, 66, 24), 34, lambda i, j: FILM[(j + i) % 6], 9, 6)
m.ball((-78, 78, 10), 24, lambda i, j: FILM[(j + i + 2) % 6], 8, 5)
m.ball((-42, -46, 72), (26, 14, 8), WHITE, 7, 4, -40)
m.ball((-66, -8, 68), (6, 13, 6), WHITE, 6, 4, 8)
m.ball((40, 48, 74), (22, 7, 6), WHITE, 7, 4, -38)
finish(m)
