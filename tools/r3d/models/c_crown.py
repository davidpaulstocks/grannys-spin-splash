"""A gold crown: a band that opens upward into eight points with balls on them, jewels all the way round."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_C, GOLD_IN, RIM = '#ecb14a~gold', '#a86f24~gold', '#ffd976~gold'
RUBY, TEAL = '#e0417f~wet', '#4fb3cf~wet'
CX, POINTS, EACH = 128, 8, 4
N = POINTS * EACH
m = Creature('crown').part('body')


def tip(j):
    """How high the edge is at column j: a point every EACH columns, the front one the tallest."""
    k = 1 - abs((j % EACH) - EACH / 2) / (EACH / 2)
    at = (j // EACH)
    return 132 - (88 if at % 4 == 0 else 66) * k ** 0.8


def ring(radius, y):
    out = []
    for j in range(N):
        # A point faces the eye: columns start half a point round.
        a = 2 * math.pi * (j - EACH / 2) / N
        r = radius(j) if callable(radius) else radius
        out.append((CX + math.sin(a) * r, y(j) if callable(y) else y, math.cos(a) * r))
    return out


flare = lambda y: 86 + (212 - y) * 0.16  # noqa: E731
rows = [ring(86, 212), ring(flare(176), 176), ring(lambda j: flare(tip(j)), tip),
        ring(lambda j: flare(tip(j)) - 7, lambda j: tip(j) + 2), ring(79, 208)]
verts, faces, cols = [v for r in rows for v in r], [], []
for i in range(5):
    for j in range(N):
        k, b = (j + 1) % N, (i + 1) % 5
        faces.append([i * N + j, i * N + k, b * N + k, b * N + j])
        cols.append(GOLD_IN if i == 3 else GOLD_C)
m.raw(verts, faces, cols)
for y, r, t in ((208, 86, 7), (174, 92, 4.5)):
    m.tube([(CX + math.sin(2 * math.pi * i / 20) * r, y, math.cos(2 * math.pi * i / 20) * r, t) for i in range(20)], RIM, 5, 1.0, True)
for i in range(POINTS):
    a = 2 * math.pi * i / POINTS
    y = tip(i * EACH + EACH // 2)
    r = flare(y) - 3
    big = i % 4 == 0
    m.ball((CX + math.sin(a) * r, y - 5, math.cos(a) * r), 11 if big else 8.5, RIM, 7, 4)
    # A cut stone: out, in, each side, up and down.
    out, side = Vector((math.sin(a), 0, math.cos(a))), Vector((math.cos(a), 0, -math.sin(a)))
    for at, w, h, c in ((150 if big else 154, 15 if big else 9, 21 if big else 13, RUBY if i % 2 == 0 else TEAL),):
        c0 = Vector((CX, at, 0)) + out * (flare(at) + 1)
        up = Vector((0, 1, 0))
        pts = [c0 + out * 9, c0 - out * 9, c0 + side * w, c0 - side * w, c0 + up * h, c0 - up * h]
        m.raw([tuple(p) for p in pts], [(0, 2, 4), (0, 4, 3), (0, 3, 5), (0, 5, 2), (1, 4, 2), (1, 3, 4), (1, 5, 3), (1, 2, 5)], c)
finish(m)
