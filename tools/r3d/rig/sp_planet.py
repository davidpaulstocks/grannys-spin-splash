"""Big Grumpiter, the miniboss: a gas giant who has got out of bed on the wrong side of the sun, his ring slipping round him and two moons for fists.
Run: blender -b --python sp_planet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

STRIPE = ('#ffb05a', '#ffd79a', '#f5803e', '#ffe9c0', '#ff9a4a', '#e8663c')
MOON, MOON_DK, MOON_LT = '#cfd4f4', '#8f96cf', '#f4f6ff'
RING_, RING_DK, RING_LT = '#5fe0e8~wet', '#2f9fc4~wet', '#c6fbff~wet'
BONES = {
    'body': ((128, 170, 0), (128, 100, 0), None),
    'tail': ((128, 132, 0), (128, 90, 0), 'body'),
    'jaw': ((128, 160, 44), (128, 174, 96), 'body'),
    'arm_l': ((40, 180, 30), (24, 200, 40), 'body'),
    'arm_r': ((216, 180, 30), (232, 200, 40), 'body'),
    'top': ((128, 44, 0), (128, 16, 0), 'body'),
}


def build():
    m = BossModel('sp_planet')
    m.part('body')
    c, r = (128, 128, 0), (84, 82, 80)
    rows = []
    n, k = 22, 13
    for i in range(k + 1):
        a = math.pi * i / k
        rows.append([(c[0], c[1] - math.cos(a) * r[1], c[2])] if i in (0, k) else
                    [(c[0] + math.sin(TAU * j / n) * math.sin(a) * r[0], c[1] - math.cos(a) * r[1], c[2] + math.cos(TAU * j / n) * math.sin(a) * r[2]) for j in range(n)])
    m.rings(rows, lambda i, j: STRIPE[(3, 0, 1, 1, 2, 0, 3, 3, 0, 5, 1, 0, 2)[i]])
    from creature import Egg
    ball = Egg(c, r)
    m.ball(ball.front(178, 92, -4), (17, 11, 8), '#ff5a5a', 10, 4)  # his spot: a boil
    m.ball(ball.front(178, 91, 2), (9, 6, 4), '#ff9a86', 8, 3)
    m.box((128, 88, 74), (104, 15, 22), STRIPE[5], 5)
    eyes(m, 128, 106, 70, 27, 21, tilt=22)
    m.ball((128, 128, 82), (13, 10, 10), STRIPE[4], 8, 4)
    m.ball((128, 154, 58), (46, 15, 26), GUM, 10, 4)
    for q in range(5):
        fang(m, 128 + (q - 2) * 17, 143 + abs(q - 2) * 1, 82 - abs(q - 2) * 6, 14, 12)
    m.part('jaw')
    m.ball((128, 175, 46), (56, 18, 37), STRIPE[0], 11, 5)
    m.ball((128, 166, 54), (44, 8, 28), GUM, 9, 3)
    for q in range(4):
        fang(m, 128 + (q - 1.5) * 21, 166, 80 - abs(q - 1.5) * 6, 14, -12)
    m.part('top')  # a nightcap of cloud, his crew's band round it
    for x, y, z, q in ((-26, 50, 10, 17), (0, 40, 14, 21), (26, 50, 10, 17), (-14, 48, -18, 17), (16, 46, -18, 17)):
        m.ball((128 + x, y, z), (q, q * .74, q), '#fff6e2', 8, 4)
    m.part('tail')  # the ring, worn low at the back and the front, tipped to one side
    N = 28
    tilt = Matrix.Rotation(math.radians(15), 3, 'Z') @ Matrix.Rotation(math.radians(-25), 3, 'X')
    rr = lambda q, y: [tuple(Vector((128, 134, 0)) + tilt @ Vector((math.sin(TAU * j / N) * q, y, math.cos(TAU * j / N) * q * 0.98))) for j in range(N)]
    for a, b, col, edge in ((94, 105, RING_LT, RING_), (108, 122, RING_, RING_DK)):
        top, bot = [rr(a, -2.4), rr(b, -2.4)], [rr(b, 2.4), rr(a, 2.4)]
        verts = top[0] + top[1] + bot[0] + bot[1]
        f, cc = [], []
        for j in range(N):
            k2 = (j + 1) % N
            for u in range(4):
                v = (u + 1) % 4
                f.append((u * N + j, u * N + k2, v * N + k2, v * N + j))
                cc.append(edge if u % 2 else (col if j % 7 else BRASS))
        m.raw(verts, f, cc)
    for s, n_ in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n_}')  # his moons
        X = lambda d: 128 + s * d
        fist_ = m.egg((X(104), 188, 40), (24, 23, 23), MOON, 9, 6)
        crater(m, fist_, X(110), 180, 7, MOON_DK, MOON_LT)
        for d in (-1, 0, 1):
            m.ball((X(104) + d * 13, 197, 60 - abs(d) * 4), (8, 9, 7), MOON_LT, 6, 3)
    m.part('body')
    medal(m, 128, 199, 52, 14)
    return m


def orbit(p, busy):
    k = (0.7, 1.1, 1.5)[busy]
    return dict(tail=(bend(p, 9 * k), 0, bend(p, 12 * k, .25)), jaw=(4 + bend(2 * p, 6 * k), 0, 0), top=(bend(2 * p, 5 * k), 0, bend(p, 9 * k)),
                arm_l=(0, 0, 0, bend(p, 3 * k), 0, bend(p, 5 * k, .25)), arm_r=(0, 0, 0, bend(p, 3 * k, .5), 0, bend(p, 5 * k, .75)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=0, own=orbit, over_the_top=0.4, throw=(
        dict(body=(-14, 0, 12, 0, 3, 1), jaw=(22, 0, 0), arm_r=(0, 0, 0, 4, 10, 12), arm_l=(0, 0, 0, -3, 0, 0), tail=(-10, 0, -14)),
        dict(body=(18, 0, -10, 0, -4, -1), jaw=(6, 0, 0), arm_r=(0, 0, 0, -10, -16, -4), arm_l=(0, 0, 0, -3, 4, 3), tail=(12, 0, 16)))))
