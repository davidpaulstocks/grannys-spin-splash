"""A round bumblebee carrying a coin."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

HONEY, NIGHT, WING = '#fbc53c', '#33365a', '#bdebec'
m = Creature('bumblebee').part('body')
# Turned about its own length (toward the eye): stripes are whole rings.
rows = [(-96, 0), (-86, 24), (-66, 46), (-42, 60), (-16, 66), (10, 62), (32, 50), (46, 0)]


def ring(z, r):
    if r <= 0:
        return [(128, 146 + (z < 0) * 8, z)]
    lift = 8 * max(0, -z) / 96
    return [(128 + math.sin(a) * r, 146 + lift - math.cos(a) * r, z) for a in (2 * math.pi * j / 12 for j in range(12))]


m.rings([ring(z, r) for z, r in rows], lambda i, j: NIGHT if i in (0, 1, 3, 5) else HONEY)
m.tube([(128, 156, -92, 7), (128, 160, -112, 2)], NIGHT, 5)
head = m.egg((128, 128, 64), (56, 52, 46), HONEY, 12, 8)
m.part('ok_face')
for x in (106, 150):
    p = head.front(x, 122, 0)
    m.ball(p, (8.5, 11, 5), INK, 7, 4)
    m.ball((x - 3, 118, p[2] + 4.5), 2.8, WHITE, 5, 3)
m.smile(head, 128, 138, 11, 8)
m.part('hit_face')
for x in (106, 150):
    p = head.front(x, 122, 2)
    for t in (45, -45):
        m.box(p, (22, 5, 5), INK, 0, (0, 0, t))
m.gape(head, 128, 146, 11, 10, False, 'hit_face')
m.part('body')
for s in (-1, 1):
    m.ball(head.front(128 + s * 36, 140, -1), (9, 7, 4), '#f58f7c', 7, 4)
    m.tube(spline([(128 + s * 16, 84, 66, 3.5), (128 + s * 24, 56, 76, 3), (128 + s * 42, 42, 86, 3)], 3), NIGHT, 4)
    m.ball((128 + s * 45, 40, 88), 8, NIGHT, 6, 4)
    m.tube([(128 + s * 40, 178, 56, 8), (128 + s * 34, 196, 84, 7)], NIGHT, 5)
    m.tube([(128 + s * 30, 200, 4, 7), (128 + s * 34, 226, 8, 6)], NIGHT, 5)
# The coin, held out in front.
m.rings([[(128, 200, 78)], *[[(128 + math.sin(a) * r, 200 - math.cos(a) * r, z) for a in (2 * math.pi * j / 12 for j in range(12))]
         for r, z in ((34, 78), (38, 82), (38, 92), (34, 96), (27, 96), (26, 93))], [(128, 200, 93)]],
        lambda i, j: '#ffd75e' if i >= 5 else GOLD)
for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
    m.limb(n, 128 + s * 16, 92, -4)
    m.tube(spline([(128 + s * 16, 92, -4, 8), (128 + s * 44, 62, -14, 24), (128 + s * 72, 36, -24, 30), (128 + s * 92, 26, -30, 16)], 5),
           WING, 7, 0.22)
finish(m)
