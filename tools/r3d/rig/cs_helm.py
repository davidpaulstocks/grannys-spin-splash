"""Rattlebonce, the fodder: an empty knight's helmet that hops about on its own two iron shoes. Its skullcap claps up over a pair of cross eyes and its
snout has teeth. Run: blender -b --python cs_helm.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 108, -54), (128, 60, -20), 'body'),
    'tail': ((128, 44, -10), (128, 14, -40), 'top'),
    'leg_l': ((104, 202, 0), (98, 232, 6), 'body'),
    'leg_r': ((152, 202, 0), (158, 232, 6), 'body'),
}


def build():
    m = BossModel('cs_helm')
    m.part('body')
    m.lathe(128, [(112, 0), (113, 60), (118, 66), (150, 70), (184, 64), (198, 70), (208, 72), (212, 66), (213, 0)], lambda i, j: BRASS if i in (5, 6) else (STEEL if j % 4 else STEEL_DK), 16, 0, 0.92)
    # What is inside: the dark, and two eyes that have no head.
    m.ball((128, 112, 0), (60, 36, 52), DARK, 10, 5)
    eyes(m, 128, 98, 46, 24, 21, tilt=0, brow=0)
    # The snout: a hound's, with breathing holes and a row of teeth at its lip.
    m.turned((128, 150, 34), (0, 0.12, 1), [(0, 0), (0, 56), (12, 53), (34, 36), (54, 17), (60, 8), (62, 0)], lambda i, j: STEEL_LT if j in (11, 12, 13, 0) else STEEL, 14)
    m.tube([(128, 108, 80, 4), (128, 136, 90, 4.6), (128, 158, 94, 5), (128, 186, 74, 4)], BRASS, 5)
    for s in (-1, 1):  # breathing slits, three a side
        for k in range(3):
            m.tube([(128 + s * (12 + k * 9), 146 + k, 89 - k * 8, 3.4), (128 + s * (17 + k * 11), 166 + k * 2, 84 - k * 10, 3.4)], DARK, 5)
    for k in range(5):
        t = (k - 2) / 2
        fang(m, 128 + math.sin(t * 1.0) * 52, 116 + abs(t) * 2, 34 + math.cos(t) * 26, 13, -17, WHITE)
    tabard(m, 128, 206, 0, 66, 20, 0.92, 34)
    m.part('top')
    dome = Face(m.lathe(128, [(24, 0), (28, 24), (42, 46), (62, 60), (80, 66), (90, 68), (94, 60), (95, 0)], lambda i, j: BRASS if i == 5 else (STEEL_LT if j in (13, 14, 15) else STEEL), 16, 0, 0.92))
    m.tube([(128, 24, -20, 5), (128, 25, 18, 5), (128, 44, 46, 5), (128, 78, 60, 5)], BRASS, 5)
    for s in (-1, 1):  # the brow is the helmet's own
        m.tube([(128 + s * 6, 92, 66, 7.5), (128 + s * 28, 80, 60, 7.5), (128 + s * 50, 66, 44, 5)], DARK, 5)
        m.ball((128 + s * 67, 78, 0), (7, 11, 11), BRASS, 7, 4)
    rivets(m, dome, [(96, 62), (160, 62), (108, 44), (148, 44)], 3.4)
    m.part('tail')  # the plume
    m.tube(spline([(128, 34, 8, 10), (134, 6, 4, 21), (152, -8, -14, 24), (182, 6, -30, 20), (202, 40, -36, 5)], 4), lambda i, j: CRIM_LT if j in (0, 1) else CRIM, 7, 1.0)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        leg(m, s, 128 + s * 26, 128 + s * 32, 200, 240, STEEL_DK, 9, 1.05)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=7, lean=4, snap=24, tail=26, over_the_top=0.8))
