"""The royal banner: rose silk hemmed with gold on its pole, a crown worked on it back and front. The cloth hangs in folds."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

ROSE, ROSE_DK, ROSE_LT, GOLD_, EDGE, TEAL = '#ff5f96', '#d83c78', '#ff8db4', '#ffc93c~gold', '#d9952a~gold', '#2fb5a8~wet'
m = Creature('royal_banner').part('body')
m.tube([(26, 34, 0, 7), (230, 34, 0, 7)], '#8a6fd0~wet', 8)
for s in (-1, 1):
    x = 128 + s * 106
    m.ball((x, 34, 0), (9, 12, 12), TEAL, 8, 5)
    m.tube([(x + s * 6, 34, 0, 11), (x + s * 16, 34, 0, 7), (x + s * 24, 34, 0, 1.6)], GOLD_, 8)
for x in (56, 104, 152, 200):  # loops
    m.tube([(x + 0, 34 + math.cos(a) * 13, math.sin(a) * 13, 5) for a in (2 * math.pi * j / 8 for j in range(8))], ROSE_DK, 4, 1.0, True)
NX, NY = 14, 5


def at(i, j, side):
    """A point of the cloth: folds that deepen as it falls, and a swallow's tail."""
    k = i / NX * 2 - 1
    v = j / NY
    y = 46 + 150 * v + (34 * (1 - abs(k)) if j == NY else 0) + 14 * v * v * (1 - abs(k))
    return (128 + k * 86 * (1 - 0.04 * math.sin(v * 5)), y, math.sin(k * 7.5 + 0.6) * (5 + 24 * v) + side * 4)


front = [at(i, j, 1) for j in range(NY + 1) for i in range(NX + 1)]
verts = front + [at(i, j, -1) for j in range(NY + 1) for i in range(NX + 1)]
q, h, faces, cols = NX + 1, len(front), [], []


def tint(i, j):
    if j == NY - 1 or i in (0, NX - 1):
        return GOLD_
    return ROSE_LT if i in (3, 4, 9) else (ROSE_DK if i in (1, 6, 12) else ROSE)


for j in range(NY):
    for i in range(NX):
        a = j * q + i
        faces += [(a, a + q, a + q + 1, a + 1), (h + a, h + a + 1, h + a + q + 1, h + a + q)]
        cols += [tint(i, j), tint(i, j)]
    a, b = j * q, j * q + NX
    faces += [(a, h + a, h + a + q, a + q), (b, b + q, h + b + q, h + b)]
    cols += [EDGE, EDGE]
for i in range(NX):
    a, b = i, NY * q + i
    faces += [(a, a + 1, h + a + 1, h + a), (b, h + b, h + b + 1, b + 1)]
    cols += [EDGE, EDGE]
m._add(verts, faces, cols)
for s in (-1, 1):  # the crown
    pts = [(-36, 22), (36, 22), (42, -20), (20, 2), (0, -32), (-20, 2), (-42, -20)]
    out = [(128 + x, 122 + y, s * 27) for x, y in pts]
    m.plate(out if s > 0 else [(x, y, z + 5) for x, y, z in out], 6, GOLD_, 1)
    for x, y in ((42, -22), (0, -34), (-42, -22)):
        m.ball((128 + x, 122 + y, s * 25), (7, 7, 6), GOLD_, 6, 4)
    for x in (-20, 0, 20):
        m.ball((128 + x, 134, s * 28), (6, 6, 4), '#ff4f7b~wet' if x == 0 else TEAL, 6, 3)
finish(m)
