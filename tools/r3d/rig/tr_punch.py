"""Clipper, the Train gang's snapper: a steel ticket punch on its own two handles, biting stars out of everything. Run: blender -b --python tr_punch.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

STEEL, STEEL_DK, STEEL_LT, GRIP = '#b6c2d4', '#7f8da6', '#dde5ef', '#2f9fb8~rubber'
BONES = {
    'body': ((128, 176, 0), (128, 120, 0), None),
    'top': ((128, 112, -26), (128, 96, 60), 'body'),
    'jaw': ((128, 128, -20), (128, 136, 60), 'body'),
    'tie': ((128, 134, 60), (128, 170, 66), 'jaw'),
    'leg_l': ((112, 150, 0), (82, 236, 6), 'body'),
    'leg_r': ((144, 150, 0), (174, 236, 6), 'body'),
}


def build():
    m = RigModel('tr_punch')
    m.part('body')
    # The pivot: two plates and a big bolt with a cross cut in it.
    m.box((128, 140, 0), (62, 50, 34), STEEL_DK, 9)
    m.lathe(128, [(118, 0), (118, 30), (128, 34), (138, 30), (138, 0)], STEEL, 10, -8)
    m.ball((128, 146, 17), (15, 15, 7), BRASS, 10, 4)
    m.box((128, 146, 24), (19, 4, 3), BRASS_DK, 0, (0, 0, 35))
    m.part('top')
    # The upper jaw: a long steel beak with the star die under it.
    m.box((128, 92, 14), (66, 34, 84), STEEL, 10)
    m.box((128, 104, 58), (52, 20, 22), STEEL_LT, 6)
    m.tube([(128, 110, 52, 9), (128, 124, 52, 8)], STEEL_DK, 5)
    m.ball((128, 84, -30), (30, 22, 18), STEEL_DK, 9, 5)
    fangs(m, 128, 112, 68, 48, 4, 13, 0, STEEL_LT)
    eyes(m, 128, 84, 54, 18, 14.5, tilt=26)
    cap(m, 128, 74, 8, 27, 0.7)
    m.part('jaw')
    m.box((128, 138, 24), (56, 15, 78), STEEL_DK, 6)
    m.box((128, 134, 60), (48, 10, 14), STEEL_LT, 3)
    fangs(m, 128, 130, 65, 44, 4, -11, 0, STEEL_LT)
    m.part('tie')
    # A clipped ticket caught on the lower jaw.
    m.box((128, 157, 66), (30, 38, 3), '#ffd84d', 1)
    m.ball((128, 162, 68), (6, 6, 1.4), '#d9363e', 5, 2)
    m.strip((116, 146, 68), (140, 146, 68), 2.4, '#b8860b', 0.8)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube(spline([(X(12), 150, 0, 9), (X(40), 172, 0, 9), (X(46), 202, 2, 9)], 5), STEEL, 7)
        m.tube(spline([(X(46), 198, 2, 11.5), (X(45), 216, 3, 12.5), (X(42), 232, 6, 12)], 4), GRIP, 8)
        for y in (204, 214, 224):
            m.tube([(X(46), y, 2.5, 13.4), (X(46), y + 3, 2.6, 13.4)], '#24768a~rubber', 8)
        m.ball((X(43), 236, 12), (16, 9, 21), GRIP, 9, 4)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=30, up=9, lean=6, own=lambda p, busy: dict(jaw=(12 * (0.3, 1.0, 0.6)[busy] * abs(bend(p, 1)), 0, 0)), throw=(
        dict(body=(-16, 0, 12, 0, 0, 1), top=(-46, 0, 0), jaw=(28, 0, 0), leg_l=(0, 12, 0), leg_r=(0, -12, 0)),
        dict(body=(26, 0, -8, 0, -3, 3), top=(8, 0, 0), jaw=(-4, 0, 0), tie=(50, 0, 0)))))
