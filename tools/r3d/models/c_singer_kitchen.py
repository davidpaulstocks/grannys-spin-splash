"""The Kitchen's singer: a ginger tom in a chef's hat on the saxophone."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

FUR, STRIPE, CREAM, PINKS = '#f39a48', '#d9772c', '#fdebd2', '#f3a09c'
m = Singer('singer_kitchen').part('body')
m.egg((122, 180, 0), (48, 58, 42), lambda i, j: STRIPE if 1 < i < 6 and j % 3 == 1 and j not in (0, 1, 13) else FUR, 14, 8)
m.ball((122, 188, 12), (31, 44, 35), CREAM, 10, 6)
head = m.egg((122, 104, 12), (54, 45, 43), lambda i, j: STRIPE if i < 3 and j in (0, 2, 12) else FUR, 14, 8)
for s in (-1, 1):
    x = 122 + s * 36
    m.rings([[(x - 17, 80, 2), (x + 17, 80, 2), (x, 80, 26)], [(x + s * 13, 40, 8)]], FUR)
    m.rings([[(x - 8, 78, 22), (x + 8, 78, 22), (x, 77, 28)], [(x + s * 9, 52, 14)]], PINKS)
    m.ball((122 + s * 13, 121, 49), (16, 12, 11), CREAM, 8, 5)
    m.tube([(122 + s * 24, 120, 50, 1.4), (122 + s * 62, 114, 38, 1)], INK, 3)
    m.tube([(122 + s * 24, 214, 6, 17), (122 + s * 25, 236, 8, 15)], FUR, 7)
    m.ball((122 + s * 26, 241, 18), (17, 9, 21), CREAM, 7, 4)
m.ball((122, 113, 60), (6, 4.5, 5), '#d9626a', 6, 4)
# The hat.
m.lathe(124, [(36, 0), (37, 25), (64, 28), (70, 25)], WHITE, 11, 12)
for x, y, z, r in ((100, 26, 12, 18), (124, 19, 6, 20), (148, 27, 12, 18), (124, 28, 28, 17)):
    m.ball((x, y, z), r, WHITE, 8, 5)
m.brows(head, ((99, 86), (145, 86)), 25, STRIPE)
for x in (99, 145):
    m.part('ok_face')
    p = head.front(x, 98, -2)
    m.ball(p, (13, 9, 7), '#f6d33c', 8, 4)
    m.ball((x + 2, 98, p[2] + 6), (4, 8, 3), INK, 6, 4)
m.weep(head, ((99, 97), (145, 97)), 15, STRIPE)
m.part('body')
m.chain(122, 142, 8, 40, 40, 11)
m.limb('tail', 84, 216, -20)
m.tube(spline([(90, 218, -20, 10), (52, 220, -26, 10), (34, 186, -26, 10), (46, 150, -24, 10), (34, 122, -24, 9)], 7),
       lambda i, j: CREAM if i >= 6 else (STRIPE if i % 2 else FUR), 7)
m.limb('sax', 128, 150, 40)
m.tube(spline([(132, 128, 68, 3.4), (158, 122, 74, 4.5), (164, 140, 74, 6), (156, 178, 74, 9), (152, 212, 76, 14), (174, 222, 80, 15), (194, 200, 86, 15)], 9),
       GOLD, 8)
# The bell opens up and toward the eye.
d = Vector((0.32, -0.62, 0.72)).normalized()
side = d.cross(Vector((0, 0, 1))).normalized()
up = side.cross(d)
hoop = lambda r, on: [tuple(Vector((194, 200, 86)) + d * on + (side * math.cos(a) + up * math.sin(a)) * r)
                      for a in (2 * math.pi * j / 12 for j in range(12))]
m.rings([hoop(12, -4), hoop(17, 12), hoop(25, 24), hoop(33, 31), hoop(33, 35), hoop(27, 33), hoop(12, 16)],
        lambda i, j: '#8d5a1c' if i >= 5 else ('#ffe08a' if i in (3, 4) else GOLD))
for y in (150, 166, 182, 198):
    m.ball((158 - (y - 150) * 0.1, y, 88), (6, 6, 3.4), '#ffe08a', 6, 3)
for x0, x1, y1 in ((80, 140, 178), (166, 172, 150)):
    m.tube(spline([(x0, 154, 14, 14), ((x0 + x1) / 2 + (14 if x0 > 122 else -12), 176, 50, 13), (x1, y1, 82, 11)], 4), FUR, 7)
    m.ball((x1, y1, 88), (13, 11, 10), CREAM, 7, 4)
finish(m)
