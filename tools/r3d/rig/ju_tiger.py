"""Snowball, a white tiger cub and a bruiser: all paws and stripes, he comes in pounces. Run: blender -b --python ju_tiger.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

FUR, FUR_DK, STRIPE, NOSE, EAR = '#fff6ea~fur', '#e4d6cf~fur', '#39406b~fur', '#ff7f96', '#ffb3c0'
BONES = {
    'body': ((128, 196, -10), (128, 150, -10), None),
    'top': ((128, 142, 26), (128, 70, 34), 'body'),
    'jaw': ((128, 122, 48), (128, 130, 74), 'top'),
    'tie': ((128, 152, 44), (128, 190, 54), 'body'),
    'arm_l': ((98, 180, 24), (92, 236, 34), 'body'),
    'arm_r': ((158, 180, 24), (164, 236, 34), 'body'),
    'leg_l': ((90, 196, -46), (84, 236, -40), 'body'),
    'leg_r': ((166, 196, -46), (172, 236, -40), 'body'),
    'tail': ((128, 174, -78), (170, 92, -110), 'body'),
}


def build():
    m = RigModel('ju_tiger')
    m.part('body')
    m.ball((128, 180, 2), (43, 38, 38), FUR, 10, 6)
    m.ball((128, 178, -44), (45, 38, 42), FUR, 10, 6)
    back = Egg((128, 179, -30), (47, 41, 60))
    for k in range(4):  # stripes over his back
        z = -72 + k * 21
        m.tube([(128 + math.sin(a) * 44.5, 179 - math.cos(a) * 38.6, z, 4.4 - 2.8 * abs(a)) for a in (-1.25, -0.6, 0, 0.6, 1.25)], STRIPE, 4, 0.6)
    m.part('tie')
    garland(m, 128, 158, 16, 40, 0.9, 5.5, 0.6, 17)
    m.part('top')
    m.egg((128, 100, 34), (54, 45, 42), FUR, 11, 7)
    skull = Egg((128, 100, 34), (54, 45, 42))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(34), 68, 28, 19), (X(42), 48, 25, 15), (X(45), 38, 24, 6)], FUR_DK, 8, 0.6)
        m.ball((X(39), 60, 36), (11, 13, 5), EAR, 7, 4)
        m.ball((X(15), 118, 72), (18, 13, 14), FUR, 9, 5)
        for k in range(3):  # cheek stripes
            y = 92 + k * 13
            p, q = skull.front(X(51 - k * 1.5), y, 0.6), skull.front(X(36 - k), y + 3, 0.8)
            leaf(m, p, q, 8, STRIPE, (s * 0.6, 0, 1), 0.35, 0.2)
        for k in range(2):
            leaf(m, (X(26), 116 + k * 7, 78), (X(58), 110 + k * 13, 82), 2.4, INK, (0, 0, 1), 0.5, 0.4)
    for d in (-1, 0, 1):  # and three on his brow
        leaf(m, skull.front(128 + d * 15, 59, 0.8), skull.front(128 + d * 9, 76, 1.4), 8, STRIPE, (0, -0.6, 1), 0.35, 0.2)
    m.ball((128, 108, 86), (9, 6.5, 6), NOSE, 7, 4)
    eyes(m, 128, 92, 68, 22, 15, look=(0, 2), tilt=24, white='#d3f2ff')
    m.part('jaw')
    m.ball((128, 130, 60), (22, 10, 18), FUR_DK, 9, 5)
    m.ball((128, 126, 73), (14, 5, 6), '#7a2440', 8, 3)
    for s in (-1, 1):
        fang(m, 128 + s * 11, 126, 80, 7, -10)
    for s, n, f in ((-1, 'arm_l', 1), (1, 'arm_r', 1), (-1, 'leg_l', 0), (1, 'leg_r', 0)):
        m.part(n)
        x, z = 128 + s * (31 if f else 40), 22 if f else -46
        limb(m, [(x, 182, z, 17), (x + s * 3, 228, z + 6, 14)], FUR, 7)
        m.tube([(x + s * 3, 206, z + 5, 16.2), (x + s * 3, 212, z + 5, 16.2)], STRIPE, 6)
        if f:
            paw(m, x + s * 4, 232, z + 12, 17, FUR, FUR_DK)
        else:
            m.ball((x + s * 4, 232, z + 12), (17, 10.5, 21), NOSE, 7, 3)
    m.part('tail')
    m.tube(spline([(128, 172, -76, 9), (140, 150, -104, 9), (168, 122, -112, 9), (164, 92, -108, 9), (150, 80, -104, 5)], 8), lambda i, j: STRIPE if i % 2 else FUR, 7)
    return m


def pounce(p, busy):
    k = (0.6, 1.5, 1)[busy]
    return dict(jaw=(6 + bend(2 * p, 5 * k), 0, 0), leg_l=(bend(p, 16 * k * (busy == 1)), 0, 0), leg_r=(bend(p, 16 * k * (busy == 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=9, lean=5, stride=46, arms=52, tail=14, own=pounce, over_the_top=0.7, throw=(
        dict(body=(-22, 0, 8, 0, 4, 0), top=(-8, 0, 0), jaw=(20, 0, 0), arm_l=(-50, 0, 0), arm_r=(-60, 0, 0), tail=(-20, 0, 20)),
        dict(body=(16, 0, -6, 0, -7, 5), top=(6, 0, 0), jaw=(28, 0, 0), arm_l=(-70, 0, 0), arm_r=(-62, 0, 0), leg_l=(46, 0, 0), leg_r=(40, 0, 0), tail=(20, 0, -20)))))
