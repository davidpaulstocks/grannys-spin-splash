"""Big Bertha, the mini-boss: a long-neck who has not noticed how big she is yet, a whole tree of a neck and a wreath of ferns. Run: blender -b --python di_long.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, SPOT, BELLY = '#f4c544', '#d3952c', '#ffe07a', '#c05a86', '#fff0c4'
FERN, FERN_D = '#6fbf52', '#3f8a42'
BONES = {
    'body': ((128, 214, -20), (128, 160, -20), None),
    'neck': ((128, 172, 10), (128, 124, 16), 'body'),
    'top': ((128, 92, 20), (128, 40, 30), 'neck'),
    'jaw': ((128, 74, 44), (128, 82, 84), 'top'),
    'tie': ((128, 178, 34), (128, 222, 44), 'body'),
    'arm_l': ((88, 196, 20), (80, 240, 26), 'body'),
    'arm_r': ((168, 196, 20), (176, 240, 26), 'body'),
    'leg_l': ((88, 196, -54), (82, 240, -50), 'body'),
    'leg_r': ((168, 196, -54), (174, 240, -50), 'body'),
    'tail': ((150, 186, -66), (222, 150, -90), 'body'),
}


def build():
    m = RigModel('di_long')
    m.part('body')
    hull = m.egg((128, 176, -22), (66, 45, 64), SKIN, 11, 7)
    m.ball((128, 190, -6), (50, 32, 54), BELLY, 9, 5)
    spots(m, hull, ((82, 158, 10), (176, 156, 11), (70, 182, 7), (186, 184, 8)), SPOT, -2)
    for k in range(4):
        spike(m, (128, 140 - 3 * k + 8 * (k == 3), -10 - k * 20), (128, 118 - 3 * k + 14 * (k == 3), -18 - k * 21), 9, SPOT, 4, 0.6)
    m.part('neck')
    m.tube(spline([(128, 178, 8, 34), (128, 152, 18, 27), (128, 124, 18, 22), (128, 96, 18, 20), (128, 78, 20, 20)], 6), SKIN, 9)
    m.tube([(128, 172, 36, 18), (128, 146, 32, 15), (128, 118, 28, 12), (128, 96, 26, 10)], BELLY, 6, 0.8)
    for x, y, r in ((106, 142, 6), (150, 126, 6), (108, 110, 5), (147, 156, 7)):
        m.ball((x, y, 26 - abs(x - 128) * 0.5 + 6), (r, r, 5), SPOT, 6, 3)
    for j in range(8):  # a wreath of ferns round her neck
        a = TAU * j / 8
        for d in (0, 1):
            leaf(m, (128 + math.sin(a) * 27, 154, 18 + math.cos(a) * 27), (128 + math.sin(a + d * .5) * 47, 180 + 6 * d, 18 + math.cos(a + d * .5) * 46), 10, FERN if (j + d) % 2 else FERN_D, 5)
    m.part('top')
    m.ball((128, 58, 26), (44, 35, 38), SKIN, 12, 7)
    m.tube([(128, 66, 44, 30), (128, 70, 68, 27), (128, 72, 80, 21)], SKIN_L, 10, 0.72)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(9), 58, 90), (3, 3.6, 2.4), DOT, 5, 3)
        m.ball((X(38), 70, 46), (8, 7, 7), '#f58a9c', 6, 3)
        # Two little knobs for horns.
        m.tube([(X(22), 32, 20, 6), (X(27), 16, 16, 5)], SKIN_D, 6)
        m.ball((X(28), 12, 15), (8, 8, 8), SPOT, 6, 3)
    eyes(m, 128, 42, 54, 23, 17, look=(0, 3), tilt=20)
    fangs(m, 128, 82, 88, 34, 3, 9, 3)
    m.part('jaw')
    m.tube([(128, 84, 40, 21), (128, 89, 64, 20), (128, 90, 76, 14)], SKIN_D, 8, 0.6)
    m.ball((128, 81, 62), (18, 6, 22), MAW, 8, 3)
    m.part('tie')
    hide(m, 128, 184, 38, 36, 40, False, bow=0.25)
    for s, (a, b) in ((-1, ('arm_l', 'leg_l')), (1, ('arm_r', 'leg_r'))):
        for nm, z in ((a, 22), (b, -54)):
            m.part(nm)
            m.tube([(128 + s * 40, 192, z, 22), (128 + s * 45, 216, z + 2, 19), (128 + s * 46, 232, z + 2, 21)], SKIN if z > 0 else SKIN_D, 7)
            for k in (-1, 0, 1):
                m.ball((128 + s * 46 + k * 12, 238, z + 20 - 3 * abs(k)), (6.4, 6, 5), CLAW, 4, 3)
    m.part('tail')
    m.tube(spline([(144, 184, -64, 26), (178, 178, -76, 17), (208, 156, -82, 10), (226, 126, -84, 5), (222, 104, -82, 2)], 7), lambda i, j: SPOT if i % 3 == 2 else SKIN, 7)
    return m


def crane(p, busy):
    k = (1, 1.2, 1.6)[busy]
    return dict(neck=(bend(p, 4 * k, .1), 0, bend(p, 7 * k)), top=(bend(p, 5 * k, .4), bend(p, 8 * k, .2), -bend(p, 6 * k)), jaw=(8 * max(0.0, bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=2, stride=26, arms=26, tail=16, own=crane, over_the_top=0.5, extra=lambda n: dict(neck=(-26, 0, 0), jaw=(24, 0, 0)) if n in ('wind', 'hit', 'fall') else (dict(neck=(34, 0, 0), jaw=(16, 0, 0)) if n == 'out' else {}), throw=(
        dict(body=(-10, 0, 0, 0, 3, 2), top=(-10, 0, 0), arm_l=(-40, 0, 0), arm_r=(-24, 0, 0), tail=(0, 0, 20)),
        dict(body=(8, 0, 0, 0, -6, 0), top=(-24, 0, 0), arm_l=(16, 0, 0), arm_r=(16, 0, 0), tail=(0, 0, -30)))))
