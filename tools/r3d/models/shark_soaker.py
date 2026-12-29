"""Shark Soaker (bomb): a blue sling on a test tube of water, a shark lying up its front."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 201
m = Kit('shark_soaker', 403, (0.497, 0.239))
SKIN, SKIN_DK, BELLY = '#58a5d6', '#2f78b2', '#f1efe2'

m.part('fork')
for s in (-1, 1):
    x = lambda v: CX + s * (CX - v)  # noqa: B023,E731
    arm = spline([(x(98), 60, 0, 21), (x(98), 98, 0, 22), (x(105), 135, 0, 23), (x(124), 172, 0, 24),
                  (x(160), 208, 0, 26), (x(192), 240, 0, 28)], 7)
    m.tube(arm, SKIN, 8)
    for y, tilt in ((74, 3), (85, -2), (96, 3)):
        m.tube([(x(98) + math.sin(a) * 25, y + math.sin(a) * tilt * s, math.cos(a) * 25, 5.6)
                for a in (2 * math.pi * j / 10 for j in range(10))], ORANGE_DK if y == 85 else ORANGE, 5, loop=True)

m.part('body')
m.lathe(CX, [(224, 0), (224, 40), (230, 49), (262, 50), (270, 46), (272, 0)],
        lambda i, j: BLUE_DK if i == 3 else '#4d9acd', 16)
tube = m.lathe(CX, [(266, 0), (266, 43), (304, 44), (310, 44), (380, 44), (410, 43), (430, 36), (444, 22), (451, 0)],
               lambda i, j: GLASS if i < 2 else '#a9dcf4' if i == 2 else WATER if i == 3 else WATER_DK, 16)
m.bubbles(tube, [(228, 293, 4), (227, 325, 3.5), (181, 379, 7.5), (217, 397, 8), (194, 417, 4), (187, 399, 3.5),
                 (219, 417, 3.5), (173, 300, 3)], '#bfe6f8', WHITE)
m.ball(tube.front(168, 400, 1.5), (3, 14, 2.5), WHITE, 6, 5, 8)

m.moving('nod', CX, 262, 30)
# (y, half width, half depth, middle's z)
BODY = [(46, 0, 0, 26), (52, 10, 8, 27), (64, 21, 16, 28), (82, 35, 24, 28), (104, 46, 30, 28), (134, 54, 33, 28),
        (166, 55, 33, 28), (196, 48, 30, 30), (224, 37, 25, 34), (250, 26, 19, 41), (276, 18, 14, 47),
        (310, 12, 10, 49), (350, 7, 6, 49), (384, 0, 0, 48)]
N = 14
rows = [[(CX, y, z)] if w == 0 else
        [(CX + math.sin(2 * math.pi * j / N) * w, y, z + math.cos(2 * math.pi * j / N) * d) for j in range(N)]
        for y, w, d, z in BODY]
m.rings(rows, lambda i, j: BELLY if 3 <= j <= 10 and 2 < i < 10 else SKIN)
spine = lambda px, py, pz: (CX + pz, px, py)  # noqa: E731  plates standing on edge: (y, z, x)
for pts, col, thick in (
        ([(102, 58, 5.5), (126, 82, 5.5), (150, 90, 5.5), (166, 80, 5.5), (181, 58, 5.5)], SKIN_DK, 11),
        ([(205, 58, 4), (219, 70, 4), (229, 68, 4), (236, 56, 4)], SKIN_DK, 8),
        ([(249, 54, 4.5), (275, 74, 4.5), (300, 80, 4.5), (345, 68, 4.5), (384, 50, 4.5), (340, 48, 4.5), (290, 48, 4.5)], SKIN_DK, 9)):
    m.plate(pts, thick, col, 1.6, swap=spine)
# Each fin swells into the back: seen from behind it is a leaf, as painted.
for y, z, tall, wide in ((141, 60, 40, 10), (220, 57, 16, 6.5), (322, 48, 58, 9)):
    m.ball((CX, y, z), (wide, tall, 14), SKIN_DK, 10, 8)
m.plate([(152, 154, 40), (126, 166, 37), (108, 184, 33), (97, 201, 29), (100, 206, 29), (120, 199, 32), (152, 197, 38)],
        9, SKIN, 2.4, mirror=CX)
for s in (-1, 1):
    m.ball((CX + s * 37, 97, 45), (4.5, 7, 4.5), INK, 8, 5, s * -20)
    m.ball((CX + s * 36, 94, 49), 1.7, WHITE, 5, 3)
    for k in range(3):
        y = 126 + k * 9
        m.tube([(CX + s * 53, y - 6, 38, 1.3), (CX + s * 46.5, y + 2, 47.5, 1.3)], INK, 4)

m.point('tie_l', 0.221 * 403, 0.148 * PIC_H, 34)
m.point('tie_r', 0.774 * 403, 0.145 * PIC_H, 34)
m.cradle(352, 43)

# The shot: a round little shark.
m.ammo()
m.balloon(SKIN, SKIN_DK, light='#7dbde4', segs=8)
m.ball((0, 6, 26), (70, 74, 78), BELLY, 8, 4)
m.plate([(-42, 104, 5), (-88, 80, 5), (-100, 10, 5), (-52, -14, 5)], 10, SKIN_DK, 3, swap=lambda y, z, x: (x, y, z))
for s in (-1, 1):
    m.cone((s * 74, 30, 10), (s * 142, 84, -10), 24, SKIN_DK, 4)
    m.cone((s * 6, 96, 0), (s * 56, 150, 0), 15, SKIN_DK, 4)
    m.eye((s * 40, -34, 78), 17, (0, -.2))
for k in range(0):
    m.cone(((k * 2 - 1) * 18, 12 + abs(k * 2 - 1) * -4, 100 - abs(k * 2 - 1) * 6), ((k * 2 - 1) * 18, 32, 98 - abs(k * 2 - 1) * 6), 10, WHITE, 3)
finish(m)
