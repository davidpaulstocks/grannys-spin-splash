"""Dicey, the Back-Seat Bunch's bouncer: a pink fluffy die on two legs, swinging its other half on the cord they hang from. Run: blender -b --python ca_dice.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, PIP = '#f2679f~fur', '#d8477f~fur', '#ff8fbb~fur', '#fff4d8'
CORD = '#3a3f58~rubber'
BONES = {
    'body': ((128, 206, 0), (128, 110, 0), None),
    'top': ((128, 150, -44), (128, 90, 20), 'body'),
    'tail': ((132, 86, -10), (200, 40, -10), 'body'),
    'twin': ((208, 40, -6), (212, 100, -2), 'tail'),
    'arm_l': ((78, 158, 10), (50, 182, 24), 'body'),
    'arm_r': ((178, 158, 10), (206, 182, 24), 'body'),
    'tie': ((128, 196, 50), (128, 230, 54), 'body'),
    **feet(26),
}


def build():
    m = RigModel('ca_dice')
    c, h = (128, 146, 0), 50
    m.part('body')
    # The lower half is the jaw the upper one claps down on; fat tufts roll over every edge.
    m.box((c[0], 178, c[2]), (2 * h, 44, 2 * h), FUR, 5)
    m.box((c[0], 157, c[2]), (2 * h - 14, 5, 2 * h - 12), MAW, 0)
    m.ball((128, 156, 24), (24, 7, 24), TONGUE, 6, 3)
    for s in (-1, 1):
        for z in (-1, 1):
            m.ball((128 + s * h, 180, z * h), (10, 15, 10), FUR_LT, 6, 3)
        for k in range(3):
            m.ball((128 + s * h, 197, -40 + k * 44), (11, 10, 21), FUR_DK, 6, 3)
        m.ball((128 + s * (h + .5), 180, 0), (3.4, 9, 9), PIP, 7, 2)
    for k in range(1, 4):
        m.ball((78 + k * 25, 197, h), (13, 10, 11), FUR_DK, 6, 3)
    fangs(m, 128, 158, h - 1, 84, 6, -13)
    m.part('top')
    m.box((128, 122, 0), (2 * h, 60, 2 * h), FUR, 5)
    for s in (-1, 1):
        for z in (-1, 1):
            for k in range(2):
                m.ball((128 + s * h, 100 + k * 26, z * h), (11, 16, 11), FUR_LT if k else FUR, 5, 3)
        for k in range(3):
            m.ball((128 + s * h, 94, -28 + k * 28), (11, 11, 16), FUR_LT, 6, 3)
            m.ball((100 + k * 28, 94, s * h), (16, 11, 11), FUR_LT, 6, 3)
        for y, z in ((112, 24), (112, -24), (136, 0)):
            m.ball((128 + s * (h + .5), y, z), (3.4, 9, 9), PIP, 7, 2)
    for x, z in ((106, 20), (150, 20), (106, -20), (150, -20)):
        m.ball((x, 91.5, z), (9, 3.4, 9), PIP, 7, 2)
    fangs(m, 128, 150, h - 1, 88, 6, 14)
    eyes(m, 128, 120, h + 1, 20, 15)
    m.part('tail')
    m.tube(spline([(128, 96, -10, 3.4), (136, 50, -14, 3.4), (170, 24, -14, 3.4), (202, 30, -8, 3.4), (208, 44, -6, 3.4)], 9), CORD, 5)
    m.part('twin')
    # The other die, six up, its tufts smaller.
    t, k = (212, 76, 0), 24
    m.tube([(208, 40, -6, 3.2), (211, 56, -2, 3.2)], CORD, 5)
    m.box(t, (2 * k, 2 * k, 2 * k), FUR, 4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.ball((t[0] + sx * k, t[1], sy * k), (6.5, 20, 6.5), FUR_LT, 6, 3)
            m.ball((t[0], t[1] + sx * k, sy * k), (20, 6.5, 6.5), FUR_LT, 6, 3)
            m.ball((t[0] + sx * 10, t[1] + sy * 10, k + .5), (5, 5, 2.6), PIP, 6, 2)
        m.ball((t[0] + sx * (k + .5), t[1], 0), (2.6, 8, 8), PIP, 5, 2)
    m.part('tie')
    bow(m, 128, 200, 54, 0.72)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 50, 158, 8, 8), (128 + s * 68, 172, 16, 7), (128 + s * 76, 180, 22, 7)], FUR_DK)
        mitt(m, 128 + s * 80, 184, 24, 11, WHITE, s)
    legs(m, 26, 202, 2, FUR_DK, '#7c4c9e~rubber')
    return m


def swing(p, busy):
    k = (1, 1.9, 1.5)[busy]
    return dict(tail=(bend(p, 5 * k), bend(p, 7 * k, .1), 0), twin=(bend(p, 12 * k, .15), bend(p, 20 * k, .2), bend(p, 24 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=26, up=7, lean=3, tail=8, own=swing, throw=(
        dict(body=(-16, 0, 26, 0, 0, -3), top=(-34, 0, 0), tail=(0, -50, 0), twin=(0, -30, 0)),
        dict(body=(20, 0, -22, 0, -3, 4), top=(4, 0, 0), tail=(50, 40, 0), twin=(40, 40, 0)))))
