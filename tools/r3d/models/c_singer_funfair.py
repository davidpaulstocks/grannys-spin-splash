"""The Funfair's singer: a monkey in a cap with a pair of cymbals."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

FUR, SKIN, COAT, CAP, CREAM = '#8a5a3c', '#f6c496', '#d8434e', '#c9603c', '#f8ecd2'
m = Singer('singer_funfair').part('body')
m.egg((128, 170, 0), (40, 46, 36), FUR, 12, 7)
m.ball((128, 170, 12), (22, 38, 29), SKIN, 9, 6)
for s in (-1, 1):
    m.ball((128 + s * 25, 166, 6), (22, 42, 36), COAT, 9, 6)
    m.tube([(128 + s * 12, 142, 38, 1.8), (128 + s * 13, 160, 44, 1.8)], WHITE, 3)
m.tube([(128 + math.sin(a) * 31, 134, 2 + math.cos(a) * 28, 10) for a in (2 * math.pi * j / 9 for j in range(9))], COAT, 5, 1, True)
head = m.egg((128, 92, 8), (50, 44, 42), FUR, 13, 8)
m.ball((128, 86, 24), (36, 23, 30), SKIN, 11, 6)
muzzle = m.egg((128, 108, 28), (38, 23, 30), SKIN, 11, 6)
face = Egg((128, 90, 24), (40, 30, 31))
for s in (-1, 1):
    m.ball((128 + s * 52, 94, 4), (17, 18, 9), FUR, 8, 5)
    m.ball((128 + s * 52, 95, 10), (11, 12, 6), SKIN, 7, 4)
    m.ball(muzzle.front(128 + s * 5, 98, 0), (2.4, 2, 2), '#8d5136', 4, 3)
    m.tube(spline([(128 + s * 24, 204, 4, 16), (128 + s * 46, 212, 20, 14), (128 + s * 36, 236, 10, 11)], 4), FUR, 7)
    m.ball((128 + s * 40, 242, 22), (17, 7, 24), SKIN, 7, 4)
# The cap, back to front.
m.ball((128, 68, 2), (52, 34, 44), lambda i, j: CREAM if j in (0, 1, 2, 3, 4, 11, 12, 13) else CAP, 14, 7)
m.ball((92, 78, -34), (34, 6, 26), CAP, 8, 4)
m.ball((128, 34, 2), (6, 5, 6), CAP, 6, 4)
m.ball((128, 70, 40), (17, 11, 9), FUR, 7, 4)
m.brows(face, ((110, 76), (146, 76)), 22, '#5c3822')
m.part('ok_face')
for x in (110, 146):
    p = face.front(x, 87, -1)
    m.ball(p, (11, 11, 5), WHITE, 8, 4)
    m.ball((x + 1, 87, p[2] + 4), (5.5, 6.5, 3), INK, 6, 4)
    m.ball((x - 1, 84, p[2] + 7), 2, WHITE, 4, 3)
m.ball(muzzle.front(128, 111, -3), (33, 9.5, 3), '#5c2430', 10, 4)
for i in range(5):
    x = 104 + i * 12
    m.box(muzzle.front(x, 113 - abs(i - 2) * 2.4, 2), (11.2, 12, 6), CHAIN if i == 1 else WHITE, 0, (0, (i - 2) * 14, (2 - i) * 9))
m.weep(face, ((109, 86), (147, 86)), 13, '#5c3822')
m.smile(muzzle, 128, 119, 15, -7, INK, 2.8, 'sad_face')
m.limb('tail', 100, 206, -20)
m.tube(spline([(104, 208, -20, 8), (62, 226, -26, 8), (28, 214, -26, 7), (26, 180, -26, 7), (46, 178, -26, 6)], 7), FUR, 6)
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 36, 146, 6)
    m.tube(spline([(128 + s * 36, 146, 6, 14), (128 + s * 70, 164, 26, 12), (128 + s * 88, 138, 34, 11)], 4), FUR, 7)
    c = (128 + s * 88, 124, 48)
    t = math.radians(s * 34)

    def ring(r, z):
        return [(c[0] + math.sin(a) * r * math.cos(t) + z * math.sin(t), c[1] - math.cos(a) * r, c[2] + z * math.cos(t) - math.sin(a) * r * math.sin(t))
                for a in (2 * math.pi * j / 16 for j in range(16))]
    m.rings([[c], ring(38, 0), ring(38, 4), ring(26, 5), ring(13, 7), ring(10, 13), ring(3, 16)],
            lambda i, j: '#ffe08a' if i in (3, 5) else (GOLD_DK if i == 0 else GOLD))
    m.ball((c[0] - s * 5, c[1] + 6, c[2] - 8), (12, 13, 9), SKIN, 7, 4)
finish(m)
