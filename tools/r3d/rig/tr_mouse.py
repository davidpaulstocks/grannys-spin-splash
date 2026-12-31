"""Light Fingers, the Train gang's thief: a portly mouse in a guard's blue coat with waxed whiskers, off with the big gold watch. Run: blender -b --python tr_mouse.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT = '#33549c', '#24407c', '#5377c0'
FUR, FUR_DK, PALE, EAR, SKIN = '#8f8579~fur', '#6d645b~fur', '#efe2cc~fur', '#f2a8ad', '#eab3a6'
BONES = {
    'body': ((128, 210, 0), (128, 140, 0), None),
    'top': ((128, 122, 4), (128, 64, 6), 'body'),
    'arm_l': ((86, 146, 6), (62, 178, 24), 'body'),
    'arm_r': ((170, 146, 6), (202, 146, 22), 'body'),
    'watch': ((202, 146, 22), (202, 200, 30), 'arm_r'),
    'leg_l': ((108, 210, 0), (106, 236, 8), 'body'),
    'leg_r': ((148, 210, 0), (150, 236, 8), 'body'),
    'tail': ((128, 206, -36), (128, 180, -80), 'body'),
}


def build():
    m = RigModel('tr_mouse')
    m.part('body')
    # A round stomach in a buttoned coat with skirts.
    m.lathe(128, [(116, 18), (128, 36), (156, 52), (182, 55), (204, 57), (218, 62), (220, 40)], COAT, 12, 0, 0.9)
    m.lathe(128, [(184, 56.4), (194, 58)], '#4a3228~leather', 12, 0, 0.9)
    m.box((128, 189, 52), (17, 14, 5), BRASS, 2)
    m.box((128, 154, 47), (5, 60, 4), COAT_DK, 0, (-6, 0, 0))
    for s in (-1, 1):
        for k, y in enumerate((146, 166)):
            m.ball((128 + s * 15, y, 45 + k * 3), (4.6, 4.6, 3), BRASS, 5, 2)
        m.box((128 + s * 38, 132, 0), (28, 7, 26), BRASS_DK, 2, (0, 0, s * 14))
    m.lathe(128, [(114, 26), (126, 34)], CAP, 11, 2)
    m.part('top')
    m.ball((128, 90, 6), (42, 37, 37), FUR, 12, 7)
    m.ball((128, 104, 32), (27, 18, 20), PALE, 10, 5)
    m.ball((128, 93, 54), (8.5, 7, 6), '#d9626c', 7, 4)
    m.box((128, 118, 46), (13, 11, 5), WHITE, 1)
    for s in (-1, 1):
        # Small ears, low; the moustache is his pride.
        m.ball((128 + s * 43, 72, -4), (17, 19, 8), FUR_DK, 9, 5)
        m.ball((128 + s * 43, 73, 2), (11, 13, 5), EAR, 8, 4)
        m.tube(spline([(128 + s * 3, 104, 54, 6), (128 + s * 20, 108, 50, 6.6), (128 + s * 40, 102, 40, 4.4), (128 + s * 50, 88, 34, 1.6)], 6), '#4c4038', 6)
    eyes(m, 128, 82, 38, 16, 11.5)
    cap(m, 128, 64, 6, 32, 0.75)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        if s < 0:
            limb(m, [(88, 146, 6, 14), (72, 162, 12, 13), (64, 176, 20, 12)], COAT_LT, 7)
            m.tube([(67, 171, 18, 13.6), (63, 178, 21, 13.6)], BRASS, 7)
            fist(m, 60, 186, 25, 11, WHITE)
        else:
            limb(m, [(168, 146, 6, 14), (186, 150, 14, 13), (200, 142, 20, 12)], COAT_LT, 7)
            m.tube([(196, 144, 18, 13.6), (202, 140, 21, 13.6)], BRASS, 7)
            fist(m, 208, 134, 25, 11, WHITE)
    m.part('watch')
    # The gold watch on its chain, as big as his head.
    m.tube([(208, 144, 30, 3), (212, 158, 34, 3), (206, 168, 34, 3)], BRASS_DK, 5)
    m.ball((206, 196, 34), (31, 31, 9), BRASS, 12, 4)
    m.ball((206, 196, 40), (24, 24, 5), '#fffaf0', 12, 4)
    m.box((206, 188, 45.4), (3.4, 17, 2), INK, 0)
    m.box((212, 197, 45.4), (14, 3.4, 2), CAP, 0)
    m.ball((206, 164, 34), (7, 6, 5), BRASS_DK, 7, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 20, 208, 2, 13), (128 + s * 21, 228, 5, 11)], COAT_DK)
        boot(m, 128 + s * 22, 234, 6, s)
    m.part('tail')
    m.tube(spline([(128, 206, -44, 5.4), (104, 208, -62, 5), (82, 190, -70, 4), (76, 164, -68, 3), (88, 148, -66, 1.6)], 8), SKIN, 5)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=12, stride=52, arms=26, tail=16, own=lambda p, busy: dict(watch=(bend(2 * p, 10), bend(p, 14), 0), arm_l=(bend(p, 8), 0, 0))))
