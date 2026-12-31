"""Cleocatra, the gang's carrier: a palace cat of polished night-blue stone, prancing off in the crown jewels. Run: blender -b --python de_cat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

BODY, BODY_D, BODY_L = '#4a3f92~wet', '#342c6e~wet', '#ffd04a~gold'
BONES = {
    'body': ((128, 176, -6), (128, 130, 0), None),
    'top': ((128, 104, 20), (128, 40, 26), 'body'),
    'tie': ((128, 126, 30), (128, 160, 36), 'body'),
    'arm_l': ((108, 160, 24), (104, 238, 30), 'body'),
    'arm_r': ((148, 160, 24), (152, 238, 30), 'body'),
    'leg_l': ((98, 180, -26), (92, 238, -24), 'body'),
    'leg_r': ((158, 180, -26), (164, 238, -24), 'body'),
    'tail': ((128, 172, -50), (178, 130, -60), 'body'),
    'ring': ((172, 60, 12), (172, 84, 12), 'top'),
}


def build():
    m = RigModel('de_cat')
    m.part('body')
    m.tube([(128, 166, -54, 20), (128, 164, -34, 33), (128, 160, -6, 34), (128, 148, 16, 31), (128, 128, 20, 23), (128, 108, 18, 18)], BODY, 10)
    # Lapis bands round her ribs.
    for z, r in ((-34, 34.4), (-20, 35)):
        m.tube([(128 + math.sin(TAU * j / 9) * r, 163 + math.cos(TAU * j / 9) * r, z, 3.4) for j in range(9)], SUN, 4, 1.0, True)
    m.part('tie')
    collar(m, 128, 116, 18, 24, 1.0, 0.95, 8)
    m.part('top')
    m.ball((128, 72, 24), (43, 34, 34), BODY, 12, 7)
    m.ball((128, 88, 50), (20, 13, 15), BODY_L, 9, 5)
    m.ball((128, 81, 64), (6, 4.6, 4), LAPIS_D, 6, 3)
    m.tube([(114, 92, 62, 1), (121, 96, 64, 2), (128, 91, 65, 2), (135, 96, 64, 2), (142, 92, 62, 1)], LAPIS_D, 4)
    for s in (-1, 1):
        fang(m, 128 + s * 8, 95, 61, 7, 11)
        X = lambda d: 128 + s * d
        # Tall ears, lapis inside.
        ear = [(X(12), 50, 22), (X(42), 58, 14), (X(38), 6, 12), (X(26), 52, 2)]
        f = [(0, 1, 2), (1, 3, 2), (3, 0, 2), (0, 3, 1)]
        m.raw(ear, [q if s < 0 else q[::-1] for q in f][::1], BODY)
        q = [(X(18), 48, 21), (X(36), 53, 17), (X(36), 18, 15), (X(27), 47, 12)]
        m.raw(q, [g if s < 0 else g[::-1] for g in f], SUN)
        # Kohl round the eyes, swept out to the side.
        m.ball((X(20), 68, 46), (18, 16, 9), SUN, 9, 3)
        m.tube([(X(32), 70, 44, 4), (X(44), 74, 34, 3.4), (X(50), 68, 24, 1)], SUN, 4)
        for k in range(2):
            m.tube([(X(16), 88 + k * 4, 60, 1.2), (X(46), 84 + k * 9, 54, 0.6)], WHITE, 3)
    eyes(m, 128, 67, 50, 20, 14, look=(0, 1), tilt=26, white='#d8fff0')
    # A sun disc between the ears.
    m.ball((128, 34, 24), (12, 12, 5), CORAL, 11, 4)
    m.tube([(108, 42, 22, 2), (112, 26, 22, 4), (118, 44, 24, 4), (138, 44, 24, 4), (144, 26, 22, 4), (148, 42, 22, 2)], SUN_D, 5)
    m.part('ring')
    m.tube([(174 + math.sin(TAU * j / 9) * 9, 62 - math.cos(TAU * j / 9) * 10, 12, 2.6) for j in range(9)], TURQ_L, 4, 1.0, True)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        m.tube([(128 + s * 17, 152, 20, 16), (128 + s * 21, 188, 24, 11), (128 + s * 21, 230, 26, 9.4)], BODY, 8)
        m.tube(ring_at(128 + s * 21, 214, 25, 11, 3.6, 7), TURQ, 4, 1.0, True)
        foot(m, 128 + s * 20, 244, 22, s, BODY_L, 1.05, 2)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.ball((128 + s * 26, 184, -30), (18, 27, 25), BODY_D, 7, 4)
        m.tube([(128 + s * 30, 200, -30, 10), (128 + s * 32, 220, -38, 8), (128 + s * 32, 236, -34, 8)], BODY_D, 6)
        foot(m, 128 + s * 32, 244, -36, s, SUN, 1.0, 2)
    m.part('tail')
    m.tube(spline([(128, 164, -50, 10), (156, 176, -66, 9), (190, 160, -68, 8.4), (200, 120, -62, 8), (178, 96, -56, 7.6), (176, 82, -54, 2)], 10), lambda i, j: SUN if i in (4, 7) else BODY, 5)
    return m


def swank(p, busy):
    return dict(ring=(bend(2 * p, 16), bend(2 * p, 22, .1), 0), top=(-3 * (busy == 1), bend(p, 7), 0), tail=(0, bend(p, 14, .1), bend(p, 14)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=0, stride=36, arms=44, tail=8, own=swank, over_the_top=0.8, throw=(
        dict(body=(-30, 0, 0, 0, 0, 3), top=(16, 0, -10), arm_l=(-30, 10, 0), arm_r=(-60, -20, 0), leg_l=(26, 0, 0), leg_r=(26, 0, 0)),
        dict(body=(14, 0, 0, 0, -5, 0), top=(-4, 0, 6), arm_l=(-14, 0, 0), arm_r=(-50, 0, 0)))))
