"""Swipe, the Bunch's thief: the screen-wash bottle in a mask, with a windscreen wiper for each arm. What he passes is gone. Run: blender -b --python ca_wiper.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

WASH, WASH_DK, WASH_LT, CAP, RUB = '#4aa8ee~wet', '#2f7fc6~wet', '#a9dcff~wet', '#f0483e', '#2f3350~rubber'
BONES = {
    'body': ((128, 210, 0), (128, 140, 0), None),
    'top': ((128, 132, 0), (128, 60, 0), 'body'),
    'arm_l': ((86, 160, 12), (24, 86, 20), 'body'),
    'arm_r': ((170, 160, 12), (232, 86, 20), 'body'),
    'tail': ((128, 58, -8), (170, 30, -20), 'top'),
    'tie': ((128, 148, 34), (128, 186, 38), 'body'),
    **feet(22),
}


def build():
    m = RigModel('ca_wiper')
    m.part('body')
    # The bottle: square shoulders, a label with a drop on it, and the wash slopping darker below.
    m.box((128, 188, 0), (82, 46, 60), WASH_DK, 9)
    m.box((128, 158, 0), (82, 44, 60), WASH, 9)
    m.disc([(100, 170, 31.5), (156, 170, 31.5), (156, 204, 31.5), (100, 204, 31.5)], WHITE)
    m.disc([(128, 173, 32.4), (138, 189, 32.4), (134, 199, 32.4), (128, 201, 32.4), (122, 199, 32.4), (118, 189, 32.4)], WASH_DK)
    m.part('top')
    m.lathe(128, [(138, 0), (138, 30), (130, 36), (96, 38), (72, 30), (64, 16), (58, 15), (58, 0)], WASH, 14, 0, 0.9)
    m.ball((108, 88, 20), (7, 15, 6), WASH_LT, 6, 4)
    # The mask, and a crooked grin.
    m.lathe(128, [(91, 38.5), (90, 40.5), (116, 41), (115, 38)], RUB, 14, 0, 0.92)
    for k in (-1, 1):
        m.plate([(158, 100, -18), (186, 100 + k * 6 + 6, -30), (182, 104 + k * 12 + 8, -30), (158, 106, -18)], 4, RUB, 0)
    eyes(m, 128, 101, 34, 17, 14.5, tilt=24)
    m.tube([(110, 124, 32, 2.6), (124, 129, 35, 3), (142, 126, 34, 3), (152, 118, 29, 2.4)], INK, 5)
    fangs(m, 131, 126, 34, 22, 3, 8, 0)
    m.part('tail')
    # The cap with its nozzle: always dribbling.
    m.lathe(128, [(40, 0), (40, 17), (44, 20), (60, 20), (60, 0)], CAP, 12)
    m.tube([(128, 42, 0, 7), (134, 28, 0, 7), (152, 24, 6, 5)], CAP, 7)
    m.ball((163, 30, 9), (5, 7, 5), WASH_LT, 6, 4)
    m.part('tie')
    bow(m, 128, 148, 34, 0.76)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # A wiper: a sprung steel arm and a long rubber blade on its frame.
        m.part(n)
        X = lambda d: 128 + s * d
        m.side_lathe(162, [(X(38), 0), (X(38), 11), (X(48), 11), (X(48), 0)][::s], CHROME_DK, 9, 12)
        m.tube([(X(44), 162, 12, 7), (X(60), 146, 18, 5.6), (X(88), 108, 24, 5)], CHROME, 6)
        c, u = Vector((X(90), 104, 26)), Vector((s * 0.5, 0.866, 0))
        a, b = c - u * 62, c + u * 62
        m.tube([(*(c - u * 34 + Vector((0, 0, 2))), 3.2), (*(c + Vector((0, 0, 7))), 4.6), (*(c + u * 34 + Vector((0, 0, 2))), 3.2)], CHROME_LT, 5)
        w = Vector((s * 0.866, -0.5, 0))
        pts = [a - w * 5, b - w * 5, b + w * 8, a + w * 8]
        v = [tuple(p + Vector((0, 0, z))) for z in (3, -3) for p in pts]
        m.raw(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], RUB)
        m.tube([(*(a + w * 9), 2.2), (*(b + w * 9), 2.2)], WASH_LT, 4)
    legs(m, 22, 206, 0, WASH_DK, '#3a3f58~rubber', 10, 1.05)
    return m


def wipe(p, busy):
    k = (1, 0, 1)[busy]
    a = (18, 0, 26)[busy]
    return dict(arm_l=(0, bend(p, a) * k, 0), arm_r=(0, bend(p, a) * k, 0), tail=(0, bend(2 * p, 6), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=12, stride=52, arms=26, own=wipe, throw=(
        dict(body=(-8, 0, 20, 0, 0, -1), top=(-8, 0, 0), arm_l=(0, 34, 0), arm_r=(0, 40, 0)),
        dict(body=(18, 0, -20, 0, -3, 2), top=(8, 0, 0), arm_l=(30, -60, 0), arm_r=(30, -70, 0)))))
