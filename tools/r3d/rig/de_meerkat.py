"""Lookout Lou, the gang's thief: a meerkat up on his toes with a coin that is not his. Run: blender -b --python de_meerkat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

FUR, FUR_D, CREAM, MASK, NOSE = '#f2a04e~fur', '#c86f34~fur', '#fff0cf~fur', '#3f2f4a~fur', '#2a2133~wet'
BONES = {
    'body': ((128, 196, 0), (128, 120, 0), None),
    'top': ((128, 104, 4), (128, 40, 10), 'body'),
    'tie': ((128, 112, 28), (128, 146, 32), 'body'),
    'arm_l': ((104, 128, 12), (106, 168, 40), 'body'),
    'arm_r': ((152, 128, 12), (184, 100, 30), 'body'),
    'leg_l': ((108, 204, 0), (102, 240, 8), 'body'),
    'leg_r': ((148, 204, 0), (154, 240, 8), 'body'),
    'tail': ((132, 210, -24), (206, 236, -34), 'body'),
}


def build():
    m = RigModel('de_meerkat')
    m.part('body')
    # A long pear of a body, three dark bars down his back.
    m.lathe(128, [(98, 0), (100, 18), (116, 24), (140, 27), (168, 33), (192, 38), (208, 34), (216, 0)], FUR, 12, 0, 0.92)
    m.ball((128, 172, 10), (27, 42, 29), CREAM, 10, 5)
    for y, w in ((142, 26), (166, 32)):
        for s in (-1, 1):
            m.tube([(128 + s * w * 0.98, y, 4, 1.6), (128 + s * w * 0.85, y - 2, -17, 5), (128 + s * 5, y - 4, -w * 0.95, 4)], MASK, 5, 0.6)
    m.part('tie')
    collar(m, 128, 108, 4, 21, 0.86, 0.9, 5)
    m.part('top')
    skull = m.egg((128, 66, 8), (40, 34, 34), FUR, 11, 7)
    m.tufts(skull, 7, 16, 11, FUR_D, lambda x, y, z: y > -0.62, 0.7)
    m.ball((128, 86, 30), (24, 17, 26), CREAM, 9, 5)
    m.ball((128, 78, 56), (8, 6.4, 6), NOSE, 7, 4)
    m.ball((128, 94, 46), (12, 6, 7), DARK, 8, 4)
    for s in (-1, 1):  # two front teeth, one a bit crooked
        m.box((128 + s * 4.6, 92, 52), (7.4, 10, 3), WHITE, 0.6, (0, 0, s * 4))
        m.ball((128 + s * 18, 62, 32), (20, 21, 11), MASK, 9, 5)
        m.ball((128 + s * 40, 58, -2), (8, 11, 9), MASK, 7, 4)
        m.tube([(128 + s * 18, 86, 46, 1.2), (128 + s * 42, 80, 44, 0.6)], NOSE, 3)
    eyes(m, 128, 62, 40, 17, 14, look=(0, 1), tilt=22)
    m.part('arm_l')
    m.tube([(104, 126, 8, 10), (88, 148, 18, 9), (98, 160, 36, 8)], FUR_D, 6)
    m.ball((104, 160, 40), (9, 8, 8), MASK, 7, 4)
    # His coin, as big as his belly, a scorpion's sting stamped on it.
    n = 12
    face = lambda r, z: [(120 + math.sin(TAU * j / n) * r, 166 - math.cos(TAU * j / n) * r, z) for j in range(n)]
    m.rings([[(120, 166, 38)], face(29, 38), face(31, 41), face(31, 47), face(28, 50), face(23, 50), face(22, 48.4), [(120, 166, 48.4)]], lambda i, j: SUN_D if i in (0, 4, 5) else (SUN if i < 4 else SUN_L))
    m.tube([(112, 176, 49, 3.6), (124, 180, 49, 3.6), (131, 168, 49, 3.4), (124, 156, 49, 3), (113, 158, 49, 1)], CLAY_D, 5, 0.6)
    m.part('arm_r')
    m.tube([(152, 126, 8, 10), (178, 128, 16, 9), (190, 104, 28, 8)], FUR_D, 6)
    m.ball((192, 96, 31), (10, 10, 9), MASK, 6, 3)
    m.tube([(196, 92, 34, 4.4), (204, 78, 38, 3.6)], MASK, 5)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.ball((128 + s * 20, 206, 2), (17, 19, 18), FUR, 7, 4)
        m.tube([(128 + s * 22, 216, 2, 9), (128 + s * 22, 234, 4, 8)], FUR_D, 6)
        foot(m, 128 + s * 22, 246, 0, s, MASK, 1.1, 2)
    m.part('tail')
    pts = spline([(132, 206, -22, 9), (162, 226, -34, 8.6), (194, 224, -36, 7.6), (212, 198, -34, 6.4), (216, 176, -32, 2.4)], 8)
    m.tube(pts, lambda i, j: MASK if i > 6 else FUR, 6)
    return m


def look(p, busy):
    """He is a lookout: up on his toes, his head flicking left and right."""
    k = (1, 0.3, 0)[busy]
    flick = max(-1.0, min(1.0, 2.6 * math.sin(p * TAU)))
    return dict(top=(0, 0, 24 * k * flick), body=(0, 0, -5 * k * flick), arm_r=(0, 6 * k * abs(flick), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=7, stride=48, arms=18, tail=14, own=look, throw=(
        dict(body=(-14, 0, 24), top=(-6, 0, -18), arm_l=(-50, 40, 0), arm_r=(-10, -40, 0)),
        dict(body=(22, 0, -24, 0, -4, 0), top=(8, 0, 14), arm_l=(-100, -20, 0), arm_r=(20, 40, 0)))))
