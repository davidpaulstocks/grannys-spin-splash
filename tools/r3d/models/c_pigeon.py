"""A pigeon lost in its pink headphones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

GREY, DARK, PALE, PINKS, GREEN, PLUM = '#a3a9bf', '#666d8a', '#c9cddb', '#f06ba0', '#6fae98', '#a983b8'
m = Singer('pigeon').part('body')
m.egg((128, 166, -6), (56, 52, 66), GREY, 10, 7)
m.ball((128, 172, 14), (42, 42, 50), PALE, 9, 6)
m.tube([(128, 146, 22, 42), (128, 126, 26, 36), (128, 104, 26, 31), (128, 86, 24, 28)], lambda i, j: (PLUM, GREEN, GREY)[min(i, 2)], 10)
head = m.egg((128, 70, 26), (38, 35, 36), GREY, 10, 6)
m.ball((128, 76, 62), (9, 6, 10), WHITE, 6, 3)
m.tube([(128, 84, 58, 9), (128, 88, 78, 6), (128, 95, 86, 2.5)], '#5d6175', 6)
for x in (108, 148):
    m.smile(head, x, 66, 9, 7, INK, 2.8)
m.gape(head, 128, 99, 9, 7, False, 'hit_face')
m.part('body')
m.tube([(128 + math.cos(a) * 42, 68 - math.sin(a) * 45, 22, 5.5) for a in (math.pi * i / 8 for i in range(9))], PINKS, 4)
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    X = lambda dx: 128 + s * dx
    m.ball((X(42), 72, 24), (12, 19, 18), PINKS, 7, 5)
    m.ball((X(49), 72, 24), (8, 12, 12), '#ffb3d0', 7, 4)
    m.tube([(X(19), 212, 6, 6), (X(20), 234, 8, 5)], '#f28c86', 5)
    for t in (-1, 0, 1):
        m.tube([(X(20), 238, 8, 5), (X(20) + t * 13, 243, 36 - abs(t) * 8, 4)], '#f28c86', 4)
    m.limb(n, X(48), 140, -4)
    m.tube(spline([(X(50), 136, 0, 22), (X(60), 166, -20, 26), (X(54), 196, -56, 12)], 5), lambda i, j: DARK if i in (2, 4) else GREY, 7, 0.4)
m.part('body')
m.plate([(106, 180, -60), (150, 180, -60), (156, 196, -110), (100, 196, -110)], 8, DARK, 0)
finish(m)
