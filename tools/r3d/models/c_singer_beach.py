"""The Beach's singer: a red crab in dark glasses shaking two maracas."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

RED_, DEEP, PALE, WOOD = '#ea5a44', '#c8412f', '#f9a583', '#f08f3c'
m = Singer('singer_beach').part('body')
shell = m.egg((128, 146, 0), (72, 50, 52), lambda i, j: DEEP if i == 0 else RED_, 16, 8)
m.ball((128, 160, 12), (56, 33, 45), PALE, 12, 6)
for s in (-1, 1):
    for i in range(3):
        m.rings([[(128 + s * (62 - i * 13), 116 - i * 8, 4 + d) if k else (128 + s * (50 - i * 13), 112 - i * 9, 4) for k, d in ((0, 0), (1, 8), (1, -8))],
                 [(128 + s * (68 - i * 11), 100 - i * 9, 4)]], DEEP)
    for i in range(3):
        m.tube(spline([(128 + s * 54, 172 + i * 6, -14 + i * 16, 9), (128 + s * (92 - i * 6), 168 + i * 14, -22 + i * 26, 8), (128 + s * (106 - i * 16), 206 + i * 12, -20 + i * 28, 3)], 4),
               lambda k, j: DEEP if k >= 3 else RED_, 5)
    m.part('ok_face')
    m.tube([(128 + s * 18, 104, 26, 4), (128 + s * 21, 78, 30, 4)], RED_, 5)
    m.ball((128 + s * 21, 72, 31), (9, 10, 8), WHITE, 7, 5)
    m.ball((128 + s * 20, 73, 38), (4, 5, 3), INK, 6, 3)
    m.part('body')
m.shades('ok_face', 128, 118, 52, 92, 0)
m.smile(shell, 128, 140, 20, 9, '#7c241b', 3)
m.shades('sad_face', 128, 90, 34, 84, -5)
m.weep(shell, ((106, 124), (150, 124)), 17, DEEP)
m.smile(shell, 128, 152, 15, -7, '#7c241b', 3.2, 'sad_face')
m.part('body')
for i, c in enumerate(('#f6c945', '#4e9ddc', '#f280ad', '#fbfaf5', '#f58d45', '#4e9ddc', '#f280ad', '#f6c945')):
    k = i / 7 * 2 - 1
    x, y = 128 + k * 58, 158 + (1 - k * k) * 18
    p = shell.front(x, y, 7)
    m.ball(p, (10, 10, 6), c, 6, 3)
    m.ball((x, y, p[2] + 5), 3.6, '#fff0a8' if c != '#f6c945' else '#e0504c', 5, 3)
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    X = lambda dx: 128 + s * dx
    m.limb(n, X(66), 134, 10)
    m.tube(spline([(X(62), 138, 8, 13), (X(98), 134, 18, 13), (X(104), 104, 26, 14)], 4), RED_, 7)
    m.ball((X(104), 82, 28), (23, 28, 17), RED_, 10, 6, s * 14)
    m.rings([[(X(104), 74, 40), (X(122), 78, 28), (X(104), 74, 16)], [(X(108), 32, 28)]], DEEP)
    m.rings([[(X(86), 78, 40), (X(98), 74, 28), (X(86), 78, 16)], [(X(82), 44, 30)]], RED_)
    m.tube([(X(100), 104, 50, 5), (X(74), 48, 52, 5)], '#e9c08a', 5)
    m.ball((X(66), 31, 53), (20, 25, 20), lambda i, j: '#fbd27a' if i in (2, 4) else WOOD, 9, 7, s * -24)
finish(m)
