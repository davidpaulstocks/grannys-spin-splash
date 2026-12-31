"""The Krill Seekers, the second flyer: one big krill and the two small ones who do whatever he does. Run: blender -b --python an_krill.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

RED, RED_DK, RED_LT, LEG_ = '#ff5b45~wet', '#c42f3c~wet', '#ffab84~wet', '#ffc9a3~wet'
BONES = {
    'body': ((128, 150, 0), (128, 110, 0), None),
    'top': ((128, 104, 14), (128, 60, 24), 'body'),
    'tail': ((132, 150, -10), (150, 196, -24), 'body'),
    'fan': ((156, 200, -20), (150, 232, 6), 'tail'),
    'arm_l': ((102, 128, 24), (62, 148, 40), 'body'),
    'arm_r': ((154, 128, 24), (194, 148, 40), 'body'),
    'leg_l': ((116, 150, 14), (104, 178, 34), 'body'),
    'leg_r': ((140, 150, 14), (152, 178, 34), 'body'),
    'one': ((44, 208, 14), (44, 180, 18), 'body'),
    'two': ((216, 78, -20), (216, 50, -16), 'body'),
}


def small(m, x, y, z, k, s):
    """A follower: a head, a curl of a tail, all eyes."""
    m.tube(spline([(x, y - 6 * k, z, 15 * k), (x + s * 5 * k, y + 14 * k, z - 6 * k, 12 * k), (x + s * 16 * k, y + 28 * k, z - 6 * k, 8 * k), (x + s * 28 * k, y + 28 * k, z, 5 * k)], 2), lambda i, j: RED if i % 2 else RED_LT, 6)
    m.ball((x, y - 14 * k, z + 6 * k), (18 * k, 17 * k, 17 * k), RED, 8, 4)
    for d in (-1, 1):
        m.ball((x + d * 9 * k, y - 18 * k, z + 20 * k), (8.6 * k, 9 * k, 5 * k), WHITE, 6, 3)
        m.ball((x + d * 7.6 * k, y - 16 * k, z + 24 * k), (4 * k, 5 * k, 2.4 * k), INK, 5, 3)
        m.box((x + d * 10 * k, y - 28 * k, z + 21 * k), (18 * k, 5 * k, 5 * k), INK, 0, (0, 0, -d * 26))
        m.tube([(x + d * 7 * k, y - 28 * k, z + 6 * k, 1.8 * k), (x + d * 20 * k, y - 44 * k, z + 10 * k, 1.6 * k)], RED_DK, 4)
        m.tube([(x + d * 12 * k, y + 2 * k, z + 6 * k, 3 * k), (x + d * 26 * k, y + 10 * k, z + 14 * k, 1.6 * k)], LEG_, 4)
    m.tube([(x + s * 26 * k, y + 28 * k, z, 6 * k), (x + s * 38 * k, y + 22 * k, z + 2, 9 * k)], RED_DK, 5, 0.5)


def build():
    m = BossModel('an_krill')
    m.part('body')
    m.egg((128, 126, 0), (38, 40, 34), RED, 12, 7)
    m.ball((128, 136, 12), (28, 28, 26), RED_LT, 9, 5)
    m.part('top')
    m.egg((128, 86, 12), (43, 36, 36), RED, 12, 7)
    eyes(m, 128, 78, 42, 23, 19, tilt=26)
    m.ball((128, 106, 40), (21, 9, 8), MAW_, 9, 4)
    fangs(m, 128, 100, 48, 34, 4, 8, 3)
    cap(m, 122, 52, 2, 0.98, -10)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube(spline([(X(24), 60, 26, 3), (X(50), 26, 30, 2.6), (X(84), 14, 20, 2), (X(108), 34, 8, 1.4)], 3), RED_DK, 4)
    m.part('tail')
    pts = spline([(130, 150, -4, 31), (136, 172, -14, 26), (148, 192, -18, 20), (158, 204, -14, 14)], 2)
    m.tube(pts, lambda i, j: RED if i % 2 else RED_DK, 8)
    m.part('fan')
    for d in (-1, 0, 1):
        m.tube([(158 + d * 5, 206, -14, 7), (162 + d * 15, 226, -4, 9), (164 + d * 18, 234, 4, 3)], RED_LT if d else RED, 6, 0.4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(28), 126, 24, 6), (X(52), 138, 36, 5.4), (X(62), 126, 48, 6)], RED_LT, 6)
        m.tube([(X(62), 128, 48, 7), (X(70), 110, 54, 6), (X(66), 96, 58, 2)], RED, 6)
        m.tube([(X(58), 126, 50, 5), (X(54), 108, 58, 2)], RED, 5)
        m.part(f'leg_{n}')
        for k in range(3):
            y = 130 + k * 13
            m.tube([(X(20 - k), y, 22, 4), (X(32), y + 14, 36, 3), (X(24), y + 26, 42, 1.6)], LEG_, 4)
    m.part('one')
    small(m, 44, 200, 14, 0.92, -1)
    m.part('two')
    small(m, 216, 76, -18, 0.84, 1)
    return m


def swarm(p, busy):
    k = (0.7, 1.2, 1.4)[busy]
    return dict(tail=(bend(2 * p, 14 * k), 0, bend(p, 6)), fan=(bend(2 * p, 30 * k, -.15), 0, 0), one=(0, bend(p, 10 * k), bend(2 * p, 8, .3), bend(p, 3 * k, .25), 0, bend(p, 4 * k)), two=(0, bend(p, 10 * k, .4), bend(2 * p, 8), bend(p, 3 * k, .6), 0, bend(p, 4 * k, .35)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, own=swarm, over_the_top=0.7))
