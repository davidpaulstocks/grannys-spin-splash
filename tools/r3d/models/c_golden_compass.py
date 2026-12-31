"""The golden compass: a fat gold case like a pocket watch's, a cream face with a red and blue needle on both sides, a ring to hang it by. The same back and front, for it spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold'
FACE, NAVY, RED_, BLUE_ = '#fff6dc', '#2c3f73', '#f0383f', '#3f8fe0'
m = Creature('golden_compass').part('body')
C, N = (128, 142), 28


def ring(r, z):
    return [(C[0] + math.sin(a) * r, C[1] - math.cos(a) * r, z) for a in (2 * math.pi * j / N for j in range(N))]


# The case: a round loaf of gold with a raised lip round each face.
rows = [[(*C, -20)], ring(70, -20), ring(74, -30), ring(86, -30), ring(96, -16), ring(98, 0), ring(96, 16), ring(86, 30), ring(74, 30), ring(70, 20), [(*C, 20)]]
m.rings(rows, lambda i, j: FACE if i in (0, 9) else (LIT if i in (2, 7) else (EDGE if i in (4, 5) else GOLD_)))
# The crown and its ring.
m.tube([(128, 50, 0, 12), (128, 38, 0, 14), (128, 30, 0, 10)], EDGE, 8)
m.tube([(128 + math.sin(a) * 18, 18 - math.cos(a) * 16, 0, 5) for a in (2 * math.pi * j / 12 for j in range(12))], LIT, 5, 1.0, True)
for s in (-1, 1):
    z = s * 23
    for k in range(4):  # the four winds
        a = math.pi / 2 * k
        x, y = C[0] + math.sin(a) * 58, C[1] - math.cos(a) * 58
        m.box((x, y, z - s), (9, 14 if k % 2 == 0 else 9, 5), NAVY, 1) if k else m.box((x, y, z - s), (11, 16, 5), RED_, 1)
    t = 0.62 * s  # the needle, a little off north
    d, n = (math.sin(t), -math.cos(t)), (math.cos(t), math.sin(t))
    for way, colour in ((1, RED_), (-1, BLUE_)):
        tip = (C[0] + d[0] * 50 * way, C[1] + d[1] * 50 * way, z)
        l, r = [(C[0] + n[0] * 12 * q, C[1] + n[1] * 12 * q, z - s * 2) for q in (-1, 1)]
        top = (C[0], C[1], z + s * 7)
        low = (C[0], C[1], z - s * 4)
        flip = way * s > 0
        faces = [(0, 1, 3), (0, 3, 2), (0, 2, 4), (0, 4, 1), (1, 4, 3), (2, 3, 4)]
        m.raw([tip, l, r, top, low], [f if not flip else f[::-1] for f in faces], colour)
    m.ball((*C, z + s * 5), (8, 8, 5), LIT, 8, 4)
finish(m)
