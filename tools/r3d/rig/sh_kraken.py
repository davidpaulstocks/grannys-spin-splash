"""Inky, the shooter: a krakling, which is a kraken that has not finished growing. It squirts first. Run: blender -b --python sh_kraken.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

SKIN, SKIN_DK, SKIN_LT, CUP = '#9a55dd~wet', '#6a34a8~wet', '#c08cf2~wet', '#ffb0d2~wet'
BONES = {
    'body': ((128, 200, 0), (128, 150, 0), None),
    'top': ((128, 160, 0), (128, 80, 0), 'body'),
    'leg_l': ((100, 196, 10), (60, 240, 20), 'body'),
    'leg_r': ((156, 196, 10), (196, 240, 20), 'body'),
    'arm_l': ((86, 184, 10), (40, 160, 20), 'body'),
    'tip_l': ((36, 158, 22), (26, 100, 26), 'arm_l'),
    'arm_r': ((170, 184, 10), (216, 160, 20), 'body'),
    'tip_r': ((220, 158, 22), (230, 100, 26), 'arm_r'),
}


def arm(m, pts, r0, r1, every=2):
    """A tentacle: a tapering tube with a row of suckers on the side the eye sees."""
    line = spline([(*p, r0 + (r1 - r0) * i / (len(pts) - 1)) for i, p in enumerate(pts)], 3)
    m.tube(line, lambda i, j: SKIN if j % 6 not in (0, 1) else SKIN_LT, 6)
    for q in line[1:-1:every]:
        m.ball((q[0], q[1], q[2] + q[3] * 0.86), (q[3] * 0.46, q[3] * 0.46, q[3] * 0.3), CUP, 5, 2)


def build():
    m = BossModel('sh_kraken')
    m.part('body')
    m.ball((128, 190, 0), (44, 22, 36), SKIN_DK, 12, 5)
    m.part('top')
    on = m.egg((128, 122, 0), (62, 68, 56), SKIN, 14, 8)
    m.ball((128, 88, -10), (57, 60, 52), SKIN, 14, 7)
    for x, y, r in ((92, 92, 9), (164, 86, 11), (178, 116, 7), (80, 122, 7), (150, 62, 7)):
        m.ball(on.front(x, max(y, 72), -1), (r, r * .9, 4), SKIN_LT, 7, 3)
    eyes(m, 128, 128, 50, 26, 24, tilt=24, white='#fff3a8')
    # A small round mouth that squirts: a dark ring of lip under two fangs.
    p = on.front(128, 168, 2)
    m.ball(p, (20, 14, 9), SKIN_LT, 10, 4)
    m.ball((128, 168, p[2] + 6), (13, 9, 6), '#3a1444', 9, 4)
    for s in (-1, 1):
        fang(m, 128 + s * 7, 160, p[2] + 11, 6, 9)
    bandana(m, 128, 92, -6, 57, 52, 9, 40, -1)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        arm(m, [(X(16), 194, 24), (X(30), 222, 34), (X(54), 240, 36), (X(72), 232, 38), (X(66), 220, 38)], 13, 5)
        arm(m, [(X(28), 194, 0), (X(58), 214, 4), (X(86), 240, 6), (X(108), 236, 10), (X(106), 222, 12)], 13, 5)
        m.part(f'arm_{n}')
        arm(m, [(X(34), 188, 10), (X(62), 192, 18), (X(88), 176, 24), (X(95), 154, 26)], 13, 9)
        m.part(f'tip_{n}')
        arm(m, [(X(95), 156, 26), (X(102), 126, 28), (X(94), 98, 30), (X(76), 98, 32), (X(74), 112, 32), (X(84), 116, 32)], 9, 4)
    return m


def curl(p, busy):
    k = (1, 1.4, 1.6)[busy]
    return dict(tip_l=(0, bend(p, 22 * k), 0), tip_r=(0, bend(p, 22 * k, .4), 0), arm_l=(0, bend(p, 10 * k, -.15), 0), arm_r=(0, bend(p, 10 * k, .25), 0), leg_l=(0, bend(2 * p, 7 * k), 0), leg_r=(0, bend(2 * p, 7 * k, .5), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=2, stride=10, arms=10, own=curl, over_the_top=0.7, throw=(
        dict(body=(-8, 0, 0, 0, 0, -3), top=(-22, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0), tip_l=(0, 30, 0), tip_r=(0, -30, 0)),
        dict(body=(12, 0, 0, 0, -4, 3), top=(22, 0, 0), arm_l=(0, -26, 0), arm_r=(0, 26, 0)))))
