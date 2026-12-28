"""The Disco's singer: a flamingo in a leather jacket with a pink keytar."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

PINKY, DEEP, HIDE, KEYS = '#f688a8', '#e0567f', '#3a3d5a', '#ee4f97'
m = Singer('singer_disco').part('body')
m.egg((122, 164, -4), (44, 44, 44), HIDE, 12, 7)
m.ball((122, 158, 14), (20, 34, 30), PINKY, 9, 6)
for a in (-1, 0, 1):
    m.tube([(100, 186, -30, 13), (62 + abs(a) * 8, 190 + a * 15, -58, 5)], DEEP, 5, 0.5)
m.tube(spline([(122, 140, 8, 18), (110, 112, 2, 14), (106, 78, 4, 14), (122, 50, 14, 17)], 6), PINKY, 9)
for s in (-1, 1):
    m.plate([(122 + s * 6, 146, 44), (122 + s * 34, 116, 28), (122 + s * 40, 140, 34)], 6, '#4b4f74', 0)
    for i in range(3):
        m.rings([[(122 + s * (30 + i * 9) - 4, 130 + i * 6, 6), (122 + s * (30 + i * 9) + 4, 130 + i * 6, 6), (122 + s * (30 + i * 9), 130 + i * 6, 14)],
                 [(122 + s * (34 + i * 10), 116 + i * 6, 8)]], '#dfe4ee')
head = m.egg((128, 46, 18), (32, 27, 30), PINKY, 12, 7)
for a, x in ((-1, 108), (0, 118), (1, 128)):
    m.tube([(x, 26, 10, 6), (x - 10 + a * 4, 10, 2, 2)], DEEP, 4)
m.tube(spline([(144, 52, 38, 14), (164, 62, 52, 14), (174, 84, 54, 9), (168, 102, 52, 4)], 6), lambda i, j: INK if i >= 3 else '#fbd9c2', 8)


def star(part, x, y, z, r, turn):
    m.part(part)
    pts = [(x + math.sin(t) * k, y - math.cos(t) * k, z) for t, k in
           ((math.radians(turn + 36 * i), r if i % 2 == 0 else r * 0.52) for i in range(10))]
    m.plate(pts, 6, GOLD, 0)
    m.ball((x, y, z), (r * 0.5, r * 0.5, 2.6), '#4a3a72', 8, 4)


for part, y, z in (('ok_face', 45, 47), ('sad_face', 24, 38)):
    star(part, 114, y, z, 17, -6)
    star(part, 146, y - 2, z - 4, 17, 6)
    m.box((130, y - 2, z - 4), (12, 4, 4), GOLD, 0)
m.weep(head, ((116, 46), (144, 44)), 11, DEEP)
m.part('body')
m.chain(120, 134, 8, 25, 28, 12, 9, 4)
for s, x1 in ((-1, 92), (1, 162)):
    m.tube(spline([(122 + s * 14, 200, -2, 9), (122 + s * 22, 222, 10, 6.5), (x1, 240, 0, 5.5)], 4), PINKY, 6)
    for t in (-1, 0, 1):
        m.tube([(x1, 240, 0, 5), (x1 + t * 17, 244, 34 - abs(t) * 6, 5)], DEEP, 4)
m.limb('keytar', 122, 176, 40)
T = 24.0
c, s_ = math.cos(math.radians(-T)), math.sin(math.radians(-T))
P = lambda u, v, z: (120 + u * c - v * s_, 180 + u * s_ + v * c, z)
m.box(P(-8, 0, 62), (124, 42, 16), KEYS, 5, (0, 0, -T))
m.box(P(-2, -5, 71), (92, 25, 4), WHITE, 0, (0, 0, -T))
for i in range(9):
    m.box(P(-42 + i * 10, -10, 74), (5, 14, 4), INK, 0, (0, 0, -T))
for i in range(3):
    m.ball(P(-58 + i * 9, 14, 71), 3.6, '#ffd3e6', 5, 3)
m.box(P(74, -4, 60), (56, 13, 10), '#3f4266', 2, (0, 0, -T))
m.box(P(108, -6, 60), (24, 24, 11), KEYS, 4, (0, 0, -T))
for i in range(3):
    m.ball(P(102 + i * 7, -21, 60), 4, WHITE, 5, 3)
for a, b_ in (((82, 142, 6), P(-20, 4, 80)), ((160, 142, 6), P(70, 4, 72))):
    m.tube(spline([(*a, 16), ((a[0] * 2 + b_[0]) / 3 + (-12 if a[0] < 122 else 16), 172, 40, 14), (*b_, 9)], 4), lambda i, j: PINKY if i >= 3 else HIDE, 7)
    m.ball(b_, (15, 10, 9), PINKY, 7, 4)
finish(m)
