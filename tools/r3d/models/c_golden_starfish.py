"""The golden starfish: five fat arms of polished gold round a dome, a row of studs down each. The same back and front, for it spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE, STUD = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold', '#fff0b0~gold'
m = Creature('golden_starfish').part('body')
C, N = (128, 134), 40


def rim(a, k):
    """How far out the edge is at angle `a`: rounded tips, soft valleys. `k` shrinks it toward the dome."""
    t = (a / (2 * math.pi) * 5) % 1
    d = abs(t - 0.5) * 2  # 1 at a tip, 0 in a valley
    d = 1 if t in (0, 1) else d
    return (44 + 70 * d ** 1.55) * k


def ring(k, z):
    return [(C[0] + math.sin(a) * rim(a, k), C[1] - math.cos(a) * rim(a, k), z) for a in (2 * math.pi * j / N for j in range(N))]


rows = [[(C[0], C[1], -40)], ring(0.34, -34), ring(0.72, -22), ring(0.96, -9), ring(1.0, 0), ring(0.96, 9), ring(0.72, 22), ring(0.34, 34), [(C[0], C[1], 40)]]
m.rings(rows, lambda i, j: EDGE if i in (3, 4) else (LIT if (j % 8) in (0, 7) else GOLD_))
for s in (-1, 1):
    for arm in range(5):
        a = 2 * math.pi * arm / 5
        for r, w in ((40, 6.4), (62, 5.4), (82, 4.4)):
            z = 40 - 0.0 - (r / 114) ** 1.3 * 34
            m.ball((C[0] + math.sin(a) * r, C[1] - math.cos(a) * r, s * z * 0.95), (w, w, w * 0.8), STUD, 5, 3)
finish(m)
