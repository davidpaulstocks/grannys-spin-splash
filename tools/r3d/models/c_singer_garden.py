"""The Garden's singer: a cool green frog on the silver flute."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

SKIN, SPOT, PALE, CUFF = '#79c26b', '#5aa553', '#d6ec9c', '#33365a'
m = Singer('singer_garden').part('body')
m.egg((128, 166, 0), (56, 58, 46), SKIN, 14, 8)
m.egg((128, 172, 12), (41, 45, 41), PALE, 11, 7)
head = m.egg((128, 88, 8), (72, 48, 50), SKIN, 16, 9)
m.ball((128, 106, 16), (60, 29, 46), PALE, 12, 6)
jaw = Egg((128, 106, 16), (60, 29, 46))
for s in (-1, 1):
    m.ball((128 + s * 36, 48, 14), (25, 24, 24), SKIN, 10, 6)
    m.ball(head.front(128 + s * 56, 74, -3), (8, 7, 5), SPOT, 6, 4)
    m.ball((128 + s * 48, 150, 24), (7, 8, 6), SPOT, 6, 4)
    m.ball(head.front(128 + s * 7, 82, 0), (2.6, 2.2, 3), '#3f7a40', 5, 3)
    # Bent legs and webbed feet.
    m.tube(spline([(128 + s * 34, 200, 6, 17), (128 + s * 66, 196, 24, 15), (128 + s * 58, 224, 16, 10), (128 + s * 66, 238, 16, 9)], 5), SKIN, 7)
    for t in (-1, 0, 1):
        m.tube([(128 + s * 66, 239, 14, 7), (128 + s * 70 + t * 20, 243, 46 - abs(t) * 8, 6)], SKIN, 5)
m.ball(head.front(150, 62, -2), (8, 5, 4), SPOT, 6, 3)
m.smile(jaw, 128, 97, 50, 9, '#2f5a35', 3)
m.shades('ok_face', 128, 64, 57, 104, -5)
m.shades('sad_face', 128, 34, 34, 96, -6)
m.weep(head, ((101, 72), (155, 72)), 17, SPOT, '#e0a83a')
m.smile(jaw, 128, 111, 24, -9, '#2f5a35', 3.4, 'sad_face')
# Arms and flute sway as one.
m.limb('flute', 128, 140, 40)
F = lambda x: (x, 142 - (x - 30) * 0.16, 74)
m.tube([(*F(14), 6.5), (*F(120), 6.5), (*F(208), 7)], lambda i, j: '#d9dfea' if j < 4 else STEEL, 8)
m.ball((*F(196)[:2], 79), (12, 7, 6), '#e9eef6', 7, 4)
for x in (40, 54, 104, 118, 132):
    m.ball((*F(x)[:2], 81), (4.5, 4.5, 3), WHITE, 6, 3)
for s, x in ((-1, 78), (1, 158)):
    fx, fy, fz = F(x)
    m.tube(spline([(128 + s * 48, 136, 10, 14), (128 + s * 66, 158, 38, 12), (fx + s * 8, fy + 14, 62, 11)], 4), SKIN, 7)
    m.tube([(fx + s * 14, fy + 19, 56, 14), (fx + s * 10, fy + 13, 62, 14)], CUFF, 7)
    for d in (-9, 0, 9):
        m.ball((fx + d, fy - 2, fz + 6), (5.5, 10, 7), SKIN, 6, 4)
finish(m)
