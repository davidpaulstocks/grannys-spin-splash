"""Pockets, the gang's thief: an orange monkey with a coin in one hand, a quiff and a tail like a question mark. Run: blender -b --python ju_monkey.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, FACE, PINK_ = '#f5822f~fur', '#c95a1e~fur', '#ffab5c~fur', '#ffdcb4', '#f79a9a'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 132, 6), (128, 60, 8), 'body'),
    'tie': ((128, 142, 30), (128, 180, 36), 'body'),
    'arm_l': ((94, 152, 4), (48, 184, 22), 'body'),
    'arm_r': ((162, 152, 4), (212, 120, 12), 'body'),
    'leg_l': ((108, 204, 0), (100, 238, 10), 'body'),
    'leg_r': ((148, 204, 0), (156, 238, 10), 'body'),
    'tail': ((132, 204, -30), (214, 170, -56), 'body'),
    'tip': ((214, 166, -56), (222, 90, -50), 'tail'),
}


def build():
    m = RigModel('ju_monkey')
    m.part('body')
    m.ball((128, 178, 0), (38, 42, 33), FUR, 10, 6)
    m.ball((128, 184, 16), (26, 31, 22), FACE, 9, 5)
    m.part('tie')
    garland(m, 128, 140, 4, 30, 0.95, 5, -0.6, 16)
    m.part('top')
    m.ball((128, 88, 6), (48, 44, 40), FUR, 12, 7)
    for s in (-1, 1):
        m.ball((128 + s * 54, 92, 4), (20, 22, 10), FUR_DK, 9, 5)
        m.ball((128 + s * 55, 93, 10), (13, 15, 7), PINK_, 8, 4)
        m.ball((128 + s * 18, 80, 28), (23, 23, 19), FACE, 9, 5)
        m.ball((128 + s * 30, 108, 36), (9, 6, 6), PINK_, 6, 3)
    m.ball((128, 108, 32), (32, 21, 22), FACE, 10, 5)
    for k in range(4):  # a quiff
        leaf(m, (118 + k * 7, 50, 18), (108 + k * 14, 24 + abs(k - 1) * 5, 30), 14, FUR_LT if k % 2 else FUR_DK, (0, -0.3, 1))
    eyes(m, 128, 80, 42, 17, 13, look=(0, 2), tilt=24)
    for s in (-1, 1):
        m.ball((128 + s * 5, 96, 52), (2.4, 2, 2), '#8a3f1c', 4, 2)
    # A grin from ear to ear.
    m.ball((128, 112, 47), (21, 9.5, 8), '#5c1f38', 9, 4)
    fangs(m, 128, 105, 55, 32, 5, 6)
    m.part('arm_l')
    limb(m, [(96, 154, 6, 11), (66, 168, 14, 9.5), (50, 184, 24, 9)], FUR, 7)
    m.ball((46, 188, 27), (12, 12, 11), FACE, 7, 4)
    m.rings([[(40 + math.sin(TAU * j / 12) * r, 182 - math.cos(TAU * j / 12) * r, z) for j in range(12)] for z, r in ((36, 17), (36, 20), (43, 20), (43, 15), (41, 14))], lambda i, j: GOLD_DK if i in (0, 3) else GOLD)
    m.box((40, 182, 42), (5, 15, 3), GOLD_DK, 0)
    m.part('arm_r')
    limb(m, [(160, 154, 6, 11), (192, 150, 12, 9.5), (208, 122, 14, 9)], FUR, 7)
    m.ball((210, 114, 15), (12, 13, 11), FACE, 7, 4)
    for d in (-1, 0, 1):
        m.tube([(210 + d * 7, 106, 18, 4.4), (211 + d * 10, 95, 20, 4)], FACE, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 20, 204, 2, 14), (128 + s * 30, 220, 8, 11), (128 + s * 27, 232, 6, 9)], FUR, 7)
        paw(m, 128 + s * 29, 236, 14, 13, FACE)
    m.part('tail')
    m.tube(spline([(130, 206, -28, 8), (168, 216, -46, 7.5), (204, 200, -56, 7), (216, 166, -56, 6.6)], 6), FUR_DK, 6)
    m.part('tip')
    m.tube(spline([(216, 168, -56, 6.6), (218, 132, -54, 6.4), (226, 100, -52, 6.2), (246, 88, -50, 6), (252, 106, -50, 5.4), (240, 114, -50, 4)], 9), FUR, 6)
    return m


def scamper(p, busy):
    k = (1, 1.5, .8)[busy]
    return dict(tip=(0, bend(2 * p, 10 * k), bend(p, 8 * k)), tail=(0, bend(p, 8 * k, .2), 0), arm_r=(0, bend(2 * p, 8 * k), 0), top=(0, 0, bend(p, 6)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=8, lean=12, stride=54, arms=20, tail=12, own=scamper))
