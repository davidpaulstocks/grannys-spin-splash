"""Memo Mouse, the Office gang's runner: a slate-grey clerk in a white collar with a briefcase as big as he is. Run: blender -b --python of_mouse.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

FUR, FUR_DK, EAR, SKIN = '#7b8199~fur', '#5b6078~fur', '#f2a8ad', '#eab3a6'
CASE, CASE_DK = '#a8683a~leather', '#7c4826~leather'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 134, 4), (128, 70, 6), 'body'),
    'tie': ((128, 142, 34), (128, 190, 38), 'body'),
    'arm_l': ((92, 152, 6), (64, 178, 20), 'body'),
    'arm_r': ((164, 152, 6), (196, 176, 18), 'body'),
    'leg_l': ((108, 204, 0), (106, 236, 8), 'body'),
    'leg_r': ((148, 204, 0), (150, 236, 8), 'body'),
    'tail': ((128, 200, -34), (128, 190, -80), 'body'),
}


def build():
    m = RigModel('of_mouse')
    m.part('body')
    m.lathe(128, [(128, 20), (146, 34), (176, 43), (200, 38), (212, 20)], FUR, 12, 0, 0.86)
    m.ball((128, 180, 22), (28, 28, 18), '#e6dccb~fur', 9, 5)
    m.part('tie')
    tie(m, 128, 140, 34, 0.95, 26)
    m.part('top')
    head = m.egg((128, 92, 8), (43, 38, 38), FUR, 12, 7)
    m.ball((128, 108, 38), (22, 16, 22), '#e6dccb~fur', 9, 5)
    m.ball((128, 99, 60), (8, 6.5, 6), '#d9626c', 7, 4)
    m.box((128, 121, 53), (12, 11, 5), WHITE, 1)
    m.strip((128, 116, 55.6), (128, 126, 55.6), 1.4, INK, 0.6)
    for s in (-1, 1):
        # Big round ears, set wide.
        m.ball((128 + s * 42, 54, -2), (29, 30, 8), FUR_DK, 11, 5)
        m.ball((128 + s * 42, 56, 4), (20, 21, 6), EAR, 9, 4)
        for k in (-1, 1):
            m.tube([(128 + s * 18, 108 + k * 2, 50, 1.5), (128 + s * 50, 106 + k * 9, 42, 0.8)], INK, 3)
    eyes(m, 128, 84, 42, 16, 10.5)
    # Paper-clip pinned behind one ear.
    m.tube([(150, 48, 30, 2.4), (166, 32, 26, 2.4), (174, 38, 25, 2.4), (156, 58, 30, 2.4), (150, 54, 32, 2.4), (164, 40, 28, 2.4)], METAL_LT, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 34, 152, 8, 10), (128 + s * 52, 168, 14, 9), (128 + s * 64, 178, 20, 8)], FUR_DK)
        m.tube([(128 + s * 57, 172, 17, 10.5), (128 + s * 62, 176.5, 19, 10.5)], WHITE, 7)
        fist(m, 128 + s * 69, 182, 23, 9.5, SKIN)
        if s == 1:
            m.tube([(188, 194, 24, 3), (188, 184, 28, 3), (206, 184, 28, 3), (206, 194, 24, 3)], CASE_DK, 4)
            m.box((197, 214, 24), (56, 42, 20), CASE, 4)
            m.box((197, 206, 24), (57, 5, 21.4), CASE_DK, 0)
            for k in (-14, 14):
                m.box((197 + k, 207, 35), (8, 10, 3), GOLD, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 20, 204, 2, 11), (128 + s * 21, 224, 5, 9)], FUR_DK)
        shoe(m, 128 + s * 21, 232, 8, s)
    m.part('tail')
    m.tube(spline([(128, 202, -32, 6), (146, 204, -56, 5), (170, 190, -66, 4.2), (182, 164, -64, 3.2), (174, 142, -62, 1.8)], 9), SKIN, 5)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=9, stride=50, tail=18))
