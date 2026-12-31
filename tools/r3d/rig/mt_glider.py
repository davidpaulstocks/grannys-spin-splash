"""Gusty, the flyer: a hang-glider that has thrown off its pilot and kept his helmet. The sail is his body, striped like a parasol, patched and snapping.
Run: blender -b --python mt_glider.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

SAIL_A, SAIL_B, SAIL_C, POLE = '#ff9d2e', '#25b3b0', '#fff2cf', '#5b5f86'
BONES = {
    'body': ((128, 170, 0), (128, 110, 0), None),
    'jaw': ((128, 142, 28), (128, 156, 74), 'body'),
    'arm_l': ((106, 96, 0), (30, 104, -10), 'body'),
    'arm_r': ((150, 96, 0), (226, 104, -10), 'body'),
    'tail': ((128, 176, 10), (128, 236, 10), 'body'),
}


def sail(m, s):
    """Half the wing: stripes from the nose out to the tip, bellied up, its back edge cut in scallops."""
    n, k = 5, 3
    X = lambda d: 128 + s * d

    def at(i, j, up):
        u, v = i / n, j / k
        x = 10 + u * 112
        front, back = (46 + u * 26, 62 - u * 44), (100 + u * 22 - (10 if i % 2 else 0), -58 + u * 26)
        y = front[0] + (back[0] - front[0]) * v * 0.55 - 13 * math.sin(math.pi * v) * (1 - u * 0.4) + u * u * 14
        return (X(x), y + (0 if up else 6), front[1] + (back[1] - front[1]) * v)
    a = [at(i, j, 1) for i in range(n + 1) for j in range(k + 1)]
    b = [at(i, j, 0) for i in range(n + 1) for j in range(k + 1)]
    v, h, q, f, c = a + b, len(a), k + 1, [], []
    for i in range(n):
        tone = (SAIL_A, SAIL_C, SAIL_B)[i % 3]
        for j in range(k):
            p = i * q + j
            f += [(p, p + 1, p + q + 1, p + q), (h + p, h + p + q, h + p + q + 1, h + p + 1)]
            c += [tone, tone]
        for j, t in ((0, POLE), (k, RED_DK)):
            p = i * q + j
            f.append((p, p + q, h + p + q, h + p))
            c.append(t)
    for i in (0, n):
        for j in range(k):
            p = i * q + j
            f.append((p, p + 1, h + p + 1, h + p))
            c.append(POLE)
    m.raw(v, f, c)
    m.tube([(X(8), 46, 62, 5), (X(66), 60, 38, 4.4), (X(122), 86, 16, 3.4)], POLE, 5)


def build():
    m = BossModel('mt_glider')
    m.part('body')
    # A pod of a body under the wing, a climber's helmet on it.
    pod = m.egg((128, 128, 6), (46, 44, 42), SAIL_B, 12, 8)
    m.tube([(128, 40, 66, 6), (128, 78, 10, 6), (128, 92, -58, 4)], POLE, 6)
    for s in (-1, 1):
        m.tube([(128, 78, 6, 3.6), (128 + s * 34, 112, 4, 3.6)], POLE, 5)
    m.rings([[(128 + math.sin(TAU * j / 12) * r, y - 7 * max(0, math.cos(TAU * j / 12)), 4 + math.cos(TAU * j / 12) * d) for j in range(12)] if r else [(128, y, 4)]
             for y, r, d in ((76, 0, 0), (82, 28, 26), (98, 45, 43), (108, 49, 48), (108, 42, 41), (104, 0, 0))], lambda i, j: RED_LT if j in (0, 11) else RED)
    for s in (-1, 1):  # goggles pushed up on it
        m.ball((128 + s * 13, 91, 42), (12, 8, 7), BRASS, 8, 4)
        m.ball((128 + s * 13, 91, 47), (9, 5.6, 4), '#8fe0ff~wet', 7, 3)
    eyes(m, 128, 120, 42, 19, 16, tilt=26)
    m.ball((128, 146, 26), (27, 11, 19), DARK, 9, 4)
    fangs(m, 128, 140, 45, 44, 5, 11, -5)
    m.part('jaw')
    m.ball((128, 158, 26), (31, 12, 24), '#1c8f95', 9, 4)
    m.ball((128, 151, 33), (17, 5, 13), '#f58a9c', 7, 3)
    m.part('tail')  # the bar he was steered by, and the scarf streaming off it
    for s in (-1, 1):
        m.tube([(128 + s * 26, 164, 4, 3.4), (128 + s * 38, 208, 22, 3.4)], POLE, 5)
    m.tube([(82, 209, 23, 4.4), (174, 209, 23, 4.4)], POLE, 6)
    for s in (-1, 1):
        m.tube([(128 + s * 28, 209, 23, 6), (128 + s * 45, 209, 23, 6)], RED, 7)
    scrap(m, 128, 170, 6, 28, 48, 0.9, -0.2)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        sail(m, s)
    return m


def snap(p, busy):
    k = (5, 14, 9)[busy]
    return dict(jaw=(2 + k * max(0.0, bend(2 * p, 1)), 0, 0), tail=(14 * (busy == 1), bend(p, 14, .2), 0))


def held(name):
    """A wing folds only so far."""
    k = {'hit': 72, 'fall': 96}.get(name, 0)
    return dict(arm_l=(0, -k, 0), arm_r=(0, k, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=13, own=snap, over_the_top=0.8, tail=8, extra=held, throw=(
        dict(body=(-30, 0, 0, 0, 3, 3), jaw=(24, 0, 0), arm_l=(0, 22, 0), arm_r=(0, -22, 0), tail=(-24, 0, 0)),
        dict(body=(30, 0, 0, 0, -6, -2), jaw=(4, 0, 0), arm_l=(0, -16, 0), arm_r=(0, 16, 0), tail=(30, 0, 0)))))
