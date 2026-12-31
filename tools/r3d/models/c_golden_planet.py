"""The golden planet, a treat worth the throw: a little gold world in stripes, a band of stars for its ring and one small moon. The same all round, for it spins."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403
from mathutils import Matrix  # noqa: E402

GOLD_, LIT, EDGE, CREAM = '#ffc93c~gold', '#ffe07a~gold', '#e8962a~gold', '#fff3c4~gold'
TAU = 2 * math.pi
m = Creature('golden_planet').part('body')
R, N, K = 68, 20, 11
ROWS = (LIT, GOLD_, CREAM, GOLD_, EDGE, GOLD_, CREAM, LIT, EDGE, GOLD_, LIT)
m.rings([[(128 + math.sin(TAU * j / N) * math.sin(math.pi * i / K) * R, 128 - math.cos(math.pi * i / K) * R, math.cos(TAU * j / N) * math.sin(math.pi * i / K) * R) for j in range(1 if i in (0, K) else N)] for i in range(K + 1)], lambda i, j: ROWS[i])
tilt = Matrix.Rotation(math.radians(-20), 3, 'Z') @ Matrix.Rotation(math.radians(-14), 3, 'X')
at = lambda a, q, y=0.0: Vector((128, 128, 0)) + tilt @ Vector((math.sin(a) * q, y, math.cos(a) * q))
M = 30
for a, b, col in ((80, 90, '#8ff0ff~wet'), (93, 112, '#ff7ab8~wet')):
    c = [[tuple(at(TAU * j / M, q, y)) for j in range(M)] for q, y in ((a, -3), (b, -3), (b, 3), (a, 3))]
    m.raw([p for q in c for p in q], [(u * M + j, u * M + (j + 1) % M, (u + 1) % 4 * M + (j + 1) % M, (u + 1) % 4 * M + j) for j in range(M) for u in range(4)], col)
for k in range(6):  # studs of light on the ring
    p = at(TAU * (k + 0.5) / 6, 102)
    m.ball(tuple(p), (8, 7, 8), CREAM, 6, 4)
m.ball((206, 62, 20), 15, '#cfe6ff~wet', 8, 6)
finish(m)
