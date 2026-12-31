"""Naughty Buoy, the sneak: a channel marker that is never where the chart says, rocking on a fat float. Run: blender -b --python sb_buoy.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

YEL, YEL_DK, BAND_ = '#ffcb2e~wet', '#d9921c~wet', '#2b3357~wet'
BONES = {
    'body': ((128, 226, 0), (128, 150, 0), None),
    'top': ((128, 88, 0), (128, 40, 0), 'body'),
    'arm_l': ((88, 150, 8), (50, 160, 24), 'body'),
    'arm_r': ((168, 150, 8), (206, 160, 24), 'body'),
    'tail': ((128, 40, 0), (176, 26, -10), 'top'),
    'leg_l': ((92, 210, 10), (86, 236, 20), 'body'),
    'leg_r': ((164, 210, 10), (170, 236, 20), 'body'),
}


def build():
    m = BossModel('sb_buoy')
    m.part('body')
    # The float, with a tyre of old rope round it.
    m.lathe(128, [(186, 40), (190, 62), (202, 72), (214, 70), (226, 54), (230, 0)], lambda i, j: YEL_DK if i > 2 else BAND_, 16)
    m.tube([(128 + math.sin(a) * 66, 193, math.cos(a) * 66, 6) for a in (TAU * j / 14 for j in range(14))], lambda i, j: ROPE if i % 2 else '#b98d50', 5, 1.0, True)
    cone = Face(m.lathe(128, [(84, 0), (85, 26), (90, 31), (112, 38), (134, 45), (160, 52), (188, 58), (190, 0)], lambda i, j: (BAND_, BAND_, YEL, YEL, YEL, YEL, YEL)[i], 16))
    eyes(m, 128, 124, 41, 21, 18, tilt=24)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: cone.front(x, y, out)})()
    grin(m, f, 128, 160, 34, 22, 5, 1.6, -0.12)
    m.part('top')
    for s in (-1, 1):
        for z in (-14, 14):
            m.tube([(128 + s * 20, 88, z, 3.2), (128 + s * 11, 50, z * .6, 3.2)], '#5f6b85', 4)
    m.box((128, 70, 0), (40, 4, 34), '#5f6b85', 0)
    lamp(m, 128, 50, 0, 1.45)
    m.part('tail')  # a pennant off the lamp's cage
    m.tube([(140, 60, -6, 2.6), (158, 18, -8, 2.6)], '#5f6b85', 4)
    m.plate([(157, 20, -6), (206, 28, -4), (150, 44, -6)], 4, VEST, 0)
    m.strip((166, 24, -5.4), (161, 40, -5.4), 7, VEST_LT, 1)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        arm(m, (128 + s * 46, 152, 6), (128 + s * 68, 168, 18), (128 + s * 84, 150, 32), 8, '#5f6b85')
        m.part(f'leg_{n}')
        m.ball((128 + s * 32, 230, 28), (20, 9, 22), '#e5342f~rubber', 8, 4)
    return m


def weeble(p, busy):
    k = (0.8, 1.5, 1.2)[busy]
    return dict(body=(bend(p, 5 * k, .25), 0, bend(p, 13 * k)), top=(0, 0, bend(p, 9 * k, -.12)), tail=(0, bend(3 * p, 16), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=3, lean=3, stride=20, arms=20, tail=6, own=weeble))
