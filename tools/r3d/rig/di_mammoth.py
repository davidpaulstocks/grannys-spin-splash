"""Tuft, a carrier: a woolly mammoth no bigger than a sofa, a basket of loot on its back. Run: blender -b --python di_mammoth.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

WOOL, WOOL_D, WOOL_L, SKIN, SKIN_D = '#a9683f~fur', '#7c4630~fur', '#cf9058~fur', '#d9a487', '#b67f68'
WICKER, WICKER_D = '#e6c27a', '#b98a48'
BONES = {
    'body': ((128, 210, -10), (128, 140, -10), None),
    'top': ((128, 142, 22), (128, 80, 30), 'body'),
    'trunk': ((128, 138, 62), (128, 176, 84), 'top'),
    'tip': ((128, 178, 84), (150, 206, 92), 'trunk'),
    'tie': ((128, 176, 40), (128, 214, 46), 'body'),
    'arm_l': ((92, 192, 22), (86, 238, 28), 'body'),
    'arm_r': ((164, 192, 22), (170, 238, 28), 'body'),
    'leg_l': ((92, 192, -44), (88, 238, -40), 'body'),
    'leg_r': ((164, 192, -44), (168, 238, -40), 'body'),
    'ear_l': ((86, 108, 14), (50, 124, 8), 'top'),
    'ear_r': ((170, 108, 14), (206, 124, 8), 'top'),
}


def build():
    m = RigModel('di_mammoth')
    m.part('body')
    hump = m.egg((128, 164, -18), (57, 48, 56), WOOL, 11, 7)
    m.tufts(hump, 22, 34, 22, lambda i, ny: (WOOL_D, WOOL, WOOL_L)[i % 3], lambda x, y, z: y < -0.6 or (z > 0.6 and y < 0.2), 0.3)
    # The basket on its back, and what it has helped itself to.
    m.lathe(128, [(50, 33), (55, 36), (88, 30), (112, 24), (118, 0)], lambda i, j: WICKER_D if (i + j) % 2 else WICKER, 10, -50)
    m.ball((128, 52, -50), (31, 15, 30), GOLD, 9, 4)
    for x, y, z in ((108, 44, -40), (148, 42, -46), (128, 34, -52)):
        m.disc([(x + math.sin(TAU * j / 9) * 13, y + math.cos(TAU * j / 9) * 13, z + 10) for j in range(9)], GOLD)
    m.part('tie')
    hide(m, 128, 176, 34, 34, 36, False, bow=0.2)
    m.part('top')
    dome = m.egg((128, 106, 22), (47, 44, 42), WOOL, 11, 7)
    m.tufts(dome, 14, 26, 18, lambda i, ny: (WOOL_L, WOOL, WOOL_D)[i % 3], lambda x, y, z: z > 0.35 or y > 0.4, 0.4)
    # The mop on its brow.
    for k in range(5):
        d = k - 2
        m.tube([(128 + d * 5, 62, 20, 7), (128 + d * 15, 60 - 4 * (2 - abs(d)), 42, 9), (128 + d * 21, 80 - 4 * (2 - abs(d)), 58, 2)], (WOOL_L, WOOL_D)[k % 2], 5, 0.6)
    eyes(m, 128, 104, 58, 22, 14, look=(0, 2), tilt=20)
    m.ball((128, 128, 52), (28, 18, 18), SKIN, 9, 5)
    for s in (-1, 1):  # the tusks
        X = lambda d: 128 + s * d
        m.tube(spline([(X(24), 136, 54, 9), (X(38), 160, 74, 8), (X(40), 176, 98, 6), (X(24), 172, 114, 2)], 5), CLAW, 6)
    for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
        m.part(n)
        m.ball((128 + s * 58, 114, 10), (22, 25, 8), WOOL_D, 8, 4, s * 18)
        m.ball((128 + s * 57, 116, 16), (14, 17, 5), SKIN_D, 7, 3, s * 18)
    m.part('trunk')
    m.tube([(128, 128, 62, 18), (128, 146, 76, 15), (128, 164, 84, 13), (128, 178, 86, 11.5)], lambda i, j: SKIN if i % 2 else SKIN_D, 8)
    m.part('tip')
    m.tube(spline([(128, 176, 86, 11.5), (132, 194, 88, 10), (146, 204, 92, 9), (160, 196, 96, 8)], 5), lambda i, j: SKIN if i % 2 else SKIN_D, 8)
    m.ball((163, 193, 97), (6, 6, 6), MAW, 6, 3)
    for s, (a, b) in ((-1, ('arm_l', 'leg_l')), (1, ('arm_r', 'leg_r'))):
        for nm, z in ((a, 24), (b, -42)):
            m.part(nm)
            m.tube([(128 + s * 35, 190, z, 20), (128 + s * 39, 214, z + 2, 19), (128 + s * 40, 224, z + 3, 18), (128 + s * 40, 236, z + 3, 17)], lambda i, j: SKIN_D if i > 1 else WOOL_D, 7)
            for k in (-1, 0, 1):
                m.ball((128 + s * 40 + k * 10, 239, z + 18 - 3 * abs(k)), (5.4, 5, 4), CLAW, 4, 3)
    return m


def sway(p, busy):
    k = (1, 1.4, 1.3)[busy]
    return dict(trunk=(bend(p, 7 * k), 0, bend(p, 9 * k, .2)), tip=(bend(p, 8 * k, .3), 0, bend(p, 12 * k, .4)), ear_l=(0, 0, 16 * k * max(0, bend(2 * p, 1))), ear_r=(0, 0, -16 * k * max(0, bend(2 * p, 1))))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=4, stride=28, arms=28, own=sway, over_the_top=0.55, extra=lambda n: dict(trunk=(-70, 0, 0), tip=(-40, 0, 0)) if n in ('wind', 'hit', 'fall') else (dict(trunk=(-20, 0, 0)) if n == 'out' else {}), throw=(
        dict(body=(-14, 0, 0, 0, 3, 2), top=(-10, 0, 0), arm_l=(-46, 0, 0), arm_r=(-30, 0, 0)),
        dict(body=(8, 0, 0, 0, -7, 0), top=(16, 0, 0), arm_l=(20, 0, 0), arm_r=(20, 0, 0)))))
