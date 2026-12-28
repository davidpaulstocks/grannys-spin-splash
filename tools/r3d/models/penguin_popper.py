"""Penguin Popper (lobber): a penguin (seen from behind) holding up a sprung dish of ice, on a jar of ice cubes."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *  # noqa: E402,F403

CX = 137
m = Kit('penguin_popper', 278, (0.496, 0.104))
COAT, COAT_LT, ICE, ICE_LT, ICE_DK, RIM = '#3b4562', '#56628a', '#a9daf0', '#dff3fb', '#7cc2e4', '#c4e8f6'

m.moving('ride_seat', CX, 172)
T = 46
t = math.radians(T)
def dish(rows):  # noqa: E302
    return [(76 - h * math.cos(t), h * math.sin(t), T, r) for h, r in rows]
m.horn(CX, dish([(-20, 0), (-20, 92), (-14, 108), (4, 112), (9, 109), (9, 97), (1, 93), (0, 60), (0, 0)]),
       lambda i, j: ICE_DK if i < 2 else ICE if i == 2 else ICE_LT if i in (3, 4) else ICE_DK if i == 5 else RIM if i == 6 else ICE_LT, 18)
at = lambda a, r: (CX + math.sin(a) * r, 76 + math.cos(a) * r * math.sin(t), math.cos(a) * r * math.cos(t) + 1)  # noqa: E731
for k in range(6):
    a, b = math.pi * k / 3 + 0.5, math.pi * (k + 1) / 3 + 0.5
    m.strip(at(a, 48), at(b, 48), 2.2, ICE_DK)
    m.strip(at(a, 48), at(a, 88), 2.2, ICE_DK)
for x, l in ((66, 11), (90, 7), (208, 12), (170, 6)):
    a = math.asin((x - CX) / 112)
    p = (CX + math.sin(a) * 111, 76 + math.cos(a) * 111 * math.sin(t), math.cos(a) * 111 * math.cos(t))
    m.tube([(p[0], p[1] - 2, p[2], 4.5), (p[0], p[1] + l, p[2] - 3, 3)], ICE_LT, 6)
m.tube(spline([(84, 108, 6, 10), (66, 122, 14, 10), (50, 134, 18, 14), (42, 139, 19, 13)], 5), ICE, 9, 0.55)

m.moving('squash', CX, 172)
turns, per = 3, 9
m.tube([(CX + math.sin(2 * math.pi * i / per) * 30, 120 + i / (turns * per) * 50, math.cos(2 * math.pi * i / per) * 30, 3.6)
        for i in range(turns * per + 1)], STEEL, 6)

m.part('body')
m.lathe(CX, [(148, 0), (150, 14), (158, 24), (172, 29), (190, 34), (212, 39), (228, 39), (244, 33), (256, 20), (260, 0)],
        lambda i, j: '#f4f1e6' if 7 <= j <= 12 and 1 < i < 8 else COAT, 20)
m.ball((CX - 18, 196, 29), (5, 14, 4), COAT_LT, 6, 5, 12)
m.ball((CX, 250, 24), (8, 12, 7), COAT, 8, 5)
for s in (-1, 1):
    m.moving('ride_seat', CX, 172)
    m.tube(spline([(CX + s * 28, 204, 0, 13), (CX + s * 42, 180, 0, 13), (CX + s * 52, 152, 2, 11.5), (CX + s * 53, 126, 4, 8),
                   (CX + s * 50, 112, 5, 4)], 8), COAT, 9, 0.6)
    m.part('body')
    m.ball((CX + s * 24, 254, 26), (17, 6, 13), ORANGE, 9, 5, s * 6)
m.lathe(CX, [(255, 0), (255, 36), (259, 41), (284, 41), (288, 37), (288, 0)], lambda i, j: '#f9a45c' if i < 2 else ORANGE, 20, ribs=0.05)

m.part('jar')
jar = m.lathe(CX, [(284, 0), (284, 35), (292, 46), (306, 54), (318, 55), (332, 54), (342, 50), (352, 49), (362, 53), (410, 54), (434, 52),
                   (446, 44), (452, 32), (452, 0)],
              lambda i, j: ICE_LT if i < 3 else '#8fd0ec' if i < 8 else '#74bfe3', 18)
def cube(x, y, size, roll, back=False):
    """An ice cube pressed against the glass: a bevelled pillow square to the surface."""
    p = jar.front(x, y, 3)
    a = math.degrees(math.asin(max(-1, min(1, (x - CX) / jar.radius(y)))))
    if back:
        p, a = (2 * CX - p[0], y, -p[2]), a + 180
    m.box(p, (size, size, 16), lambda n: WHITE if n[1] > 0.6 else ICE_LT if abs(n[0]) + n[1] < 0.35 else RIM, 4, (0, a, roll))
for x, y, size, roll in ((135, 357, 28, 20), (111, 386, 24, -14), (157, 389, 25, 12), (127, 420, 27, -6), (166, 421, 23, 18),
                         (108, 326, 22, 10), (139, 322, 24, -16), (167, 337, 23, 8), (176, 366, 18, -10), (99, 414, 18, 8)):
    cube(x, y, size, roll)
m.ball(jar.front(104, 306, 1), (3, 9, 2.5), WHITE, 6, 4, 16)

m.cradle(378, 53)
m.ammo()
m.ball((0, 0, 0), (96, 100, 92), COAT, 10, 6)
m.ball((0, 14, 20), (76, 78, 80), '#f4f1e6', 8, 5)
m.eye((-30, -30, 82), 15, white=WHITE)
m.eye((30, -30, 82), 15, white=WHITE)
m.cone((0, -8, 92), (0, 2, 130), 17, ORANGE, 4)
for s in (-1, 1):
    m.cone((s * 84, -14, 0), (s * 122, 70, 10), 24, COAT, 4)
    m.ball((s * 34, 98, 30), (28, 9, 26), ORANGE, 6, 3)
m.ball((0, -92, 0), (58, 24, 56), '#f0709f~fur', 8, 4)
m.ball((0, -122, 0), 22, WHITE, 5, 3)
finish(m)
