"""Grumblestone, the bruiser: a gargoyle climbed down off the gutter, all jaw and knuckles, a downspout's puddle still in his ears.
Run: blender -b --python cs_gargoyle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 200, -4), (128, 150, 0), None),
    'top': ((128, 130, 22), (128, 80, 34), 'body'),
    'jaw': ((128, 122, 34), (128, 136, 78), 'top'),
    'arm_l': ((78, 146, 6), (36, 196, 26), 'body'),
    'arm_r': ((178, 146, 6), (220, 196, 26), 'body'),
    'leg_l': ((104, 208, 0), (98, 236, 8), 'body'),
    'leg_r': ((152, 208, 0), (158, 236, 8), 'body'),
    'wing_l': ((108, 128, -34), (44, 66, -46), 'body'),
    'wing_r': ((148, 128, -34), (212, 66, -46), 'body'),
}
MOSS = '#7fae6a'


def build():
    m = BossModel('cs_gargoyle')
    m.part('body')
    m.egg((128, 160, -8), (56, 44, 42), STONE, 10, 6)
    m.egg((128, 194, -4), (40, 26, 34), STONE_DK, 9, 5)
    m.ball((128, 170, 14), (32, 28, 24), STONE_LT, 9, 5)
    for x, y, r in ((92, 134, 9), (160, 128, 11), (170, 176, 7)):
        m.ball((x, y, 14), (r * 1.3, r * .7, r), MOSS, 6, 2)
    tabard(m, 128, 144, 6, 40, 40, 0.85, 27)
    m.part('top')
    head = m.egg((128, 88, 28), (46, 36, 38), STONE, 11, 7)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube(spline([(X(24), 62, 18, 12), (X(44), 42, 14, 10), (X(46), 18, 16, 2.5)], 4), STONE_LT, 6)
        m.tube([(X(40), 88, 14, 12), (X(66), 72, 6, 10), (X(82), 54, 0, 2)], STONE_DK, 5, 0.5)
        m.tube([(X(42), 88, 20, 7), (X(62), 76, 12, 6), (X(74), 62, 6, 2)], '#c99ab8', 4, 0.4)
    eyes(m, 128, 82, 58, 19, 15.5, tilt=26, white='#ffe9a0')
    m.box((128, 66, 58), (74, 13, 20), STONE_LT, 4)  # one great ledge of a brow
    m.ball((128, 98, 68), (15, 10, 10), STONE_LT, 7, 4)
    for s in (-1, 1):
        m.ball((128 + s * 7, 101, 76), (3.6, 3, 3), DARK, 5, 3)
    m.ball((128, 116, 40), (36, 12, 28), DARK, 9, 4)
    m.part('jaw')
    m.ball((128, 128, 42), (43, 16, 32), STONE, 10, 5)
    for k in range(5):
        t = (k - 2) / 2
        fang(m, 128 + t * 31, 120 + abs(t) * 1, 68 - abs(t) * 14, 11, -(26 if abs(t) == .5 else 12), WHITE)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.ball((X(54), 142, 2), (22, 21, 21), STONE_LT, 8, 5)
        m.tube([(X(56), 146, 4, 15), (X(82), 172, 14, 14), (X(90), 196, 26, 17)], STONE, 7)
        m.ball((X(90), 212, 32), (23, 19, 21), STONE_LT, 8, 5)
        for d in (-1, 0, 1):
            m.ball((X(90) + d * 13, 217, 49 - abs(d) * 4), (7, 9, 7), STONE, 5, 3)
        m.part(f'leg_{n}')
        m.tube([(X(24), 204, 0, 15), (X(29), 226, 4, 13)], STONE_DK, 6)
        m.ball((X(30), 232, 14), (18, 9, 20), STONE, 7, 4)
        for d in (-1, 0, 1):
            m.ball((X(30) + d * 10, 235, 31 - abs(d) * 3), (4.6, 4.6, 6), WHITE, 4, 2)
        m.part(f'wing_{n}')
        root, wrist = (X(20), 132, -34), (X(74), 58, -46)
        m.tube([(*root, 9), (*wrist, 6)], STONE_DK, 5)
        tips = [(X(118), 80, -42), (X(112), 118, -40), (X(76), 146, -38)]
        for t in tips:
            m.tube([(*wrist, 5), (*t, 2)], STONE_DK, 4)
        edge = [wrist, tips[0], (X(102), 100, -42), tips[1], (X(86), 124, -40), tips[2], root]
        m.plate([(x, y, z + 2) for x, y, z in edge][::s], 5, STONE, 0)
    return m


def shrug(p, busy):
    k = (0.7, 1.4, 1.3)[busy]
    w = bend(2 * p, 12 * k, .1)
    return dict(wing_l=(0, w, 0), wing_r=(0, -w, 0), jaw=(4 + bend(2 * p, 4 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=5, stride=28, arms=30, own=shrug, over_the_top=0.6, throw=(
        dict(body=(-18, 0, 10), top=(-18, 0, 0), jaw=(26, 0, 0), arm_r=(-150, -30, 0), arm_l=(-150, 30, 0), wing_l=(0, 34, 0), wing_r=(0, -34, 0)),
        dict(body=(28, 0, 0, 0, -4, -1), top=(6, 0, 0), jaw=(10, 0, 0), arm_r=(-26, 0, 0), arm_l=(-26, 0, 0), wing_l=(0, -20, 0), wing_r=(0, 20, 0)))))
