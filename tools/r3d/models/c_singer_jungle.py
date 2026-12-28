"""The Jungle's singer: a toucan with a feather headdress and a thumb piano."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

BLACK, WING, CREAM, BEAK, BEAK_LO = '#3a3d5a', '#2c2f49', '#fdf3d8', '#fba53a', '#f07f33'
m = Singer('singer_jungle').part('body')
m.egg((118, 164, 0), (50, 52, 48), BLACK, 12, 8)
m.tube([(116, 134, 6, 36), (118, 84, 10, 33)], BLACK, 11)
m.ball((124, 124, 24), (28, 36, 25), CREAM, 10, 6)
head = m.egg((118, 78, 10), (42, 38, 38), BLACK, 12, 7)
m.ball((122, 90, 34), (30, 24, 17), CREAM, 9, 5)
# The great beak swings across and toward the eye.
b = spline([(126, 80, 38, 25), (158, 70, 60, 26), (196, 80, 74, 20), (222, 106, 78, 8)], 7)
m.tube(b, lambda i, j: INK if i >= 5 else BEAK, 9, 0.8)
m.tube([(x - 6, y + r * 0.62, z + 2, r * 0.5) for x, y, z, r in b[:6]], BEAK_LO, 6)
m.part('ok_face')
m.box((174, 90, 90), (48, 8, 6), WHITE, 1, (0, 18, 10))
m.shades('ok_face', 118, 70, 50, 72, 3)
m.shades('sad_face', 118, 44, 38, 70, 5)
m.weep(Egg((118, 78, 12), (42, 38, 41)), ((92, 72), (140, 62)), 13, BEAK_LO)
m.part('body')
m.tube([(118 + math.sin(a) * 39, 56 - math.cos(a) * 3, 6 + math.cos(a) * 36, 6) for a in (2 * math.pi * j / 10 for j in range(10))],
       lambda i, j: '#d8434e' if i % 2 else '#f6c945', 4, 1, True)
for i, (c, a) in enumerate((('#2f8f9d', -74), ('#e0504c', -50), ('#f6b23c', -26), ('#e0504c', -3), ('#2f8f9d', 22), ('#f6b23c', 44))):
    t = math.radians(a)
    m.tube([(118 + math.sin(t) * 30, 54 - math.cos(t) * 10, -8, 5), (118 + math.sin(t) * 52, 40 - math.cos(t) * 22, -14, 9), (118 + math.sin(t) * 76, 36 - math.cos(t) * 30, -18, 2.5)], c, 5, 0.4)
m.chain(120, 136, 8, 41, 42, 11)
for a in (-1, 0, 1):
    m.tube([(86, 180, -24, 13), (28 + abs(a) * 6, 152 + a * 17, -46, 8)], WING, 5, 0.5)
for s in (-1, 1):
    x = 118 + s * 24
    m.tube([(x, 206, 4, 9), (x + s * 4, 236, 8, 6)], '#f0a03c', 6)
    for t in (-1, 0, 1):
        m.tube([(x + s * 4, 239, 8, 5.5), (x + s * 5 + t * 17, 243, 38 - abs(t) * 8, 5)], '#f0a03c', 4)
m.limb('box', 140, 160, 40)
m.box((166, 166, 66), (62, 72, 18), '#b8733a', 4, (0, -12, 12))
m.ball((160, 184, 77), (9, 9, 4), '#5c3517', 8, 4)
m.box((172, 142, 78), (46, 6, 5), STEEL, 0, (0, -12, 12))
for i in range(6):
    m.box((152 + i * 7.4, 154 + i * 1.6, 77 - i * 1.2), (4, 26 + (i % 3) * 5, 4), '#e4e8f0', 0, (0, -12, 12))
for x, y, s in ((74, 150, -1), (156, 146, 1)):
    m.tube(spline([(x, y, 16, 17), (x + (4 if s < 0 else 34), y + 30, 44, 15), (138 if s < 0 else 196, 184, 76, 9)], 4), WING, 6, 0.7)
finish(m)
