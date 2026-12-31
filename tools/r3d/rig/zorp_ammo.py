"""What Captain Zorp throws: a small angry planet, its ring on crooked. Only its picture ships (public/sprites/villains/ammo/zorp.webp), cut by zorp-pictures.py."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403
from creature import Egg  # noqa: E402

BONES = {'body': ((128, 170, 0), (128, 100, 0), None)}
STRIPE = ('#ff5f9e', '#ffd0dc', '#d93c86', '#ff9ac0', '#ff5f9e', '#ffd0dc', '#d93c86', '#ff7fb0')


def build():
    m = BossModel('zorp_ammo')
    m.part('body')
    r, n, k = 84, 24, 12
    m.rings([[(128 + math.sin(TAU * j / n) * math.sin(math.pi * i / k) * r, 128 - math.cos(math.pi * i / k) * r, math.cos(TAU * j / n) * math.sin(math.pi * i / k) * r) for j in range(1 if i in (0, k) else n)] for i in range(k + 1)],
            lambda i, j: STRIPE[i % 8])
    ball = Egg((128, 128, 0), (r, r, r))
    eyes(m, 128, 104, 68, 32, 25, tilt=26)
    grin(m, ball, 128, 146, 42, 22, 5, 2)
    tilt = Matrix.Rotation(math.radians(-18), 3, 'Z') @ Matrix.Rotation(math.radians(-24), 3, 'X')
    N = 40
    for a, b, col in ((94, 108, '#8ff0ff~wet'), (111, 126, '#ffd23c~gold')):
        c = [[tuple(Vector((128, 134, 0)) + tilt @ Vector((math.sin(TAU * j / N) * q, y, math.cos(TAU * j / N) * q))) for j in range(N)] for q, y in ((a, -3), (b, -3), (b, 3), (a, 3))]
        m.raw([p for q in c for p in q], [(u * N + j, u * N + (j + 1) % N, (u + 1) % 4 * N + (j + 1) % N, (u + 1) % 4 * N + j) for j in range(N) for u in range(4)], col)
    return m


if __name__ == '__main__':
    ends(build, BONES, {'idle': cycle(8, 4, lambda p: {}), 'hit': cycle(8, 2, lambda p: {})})
