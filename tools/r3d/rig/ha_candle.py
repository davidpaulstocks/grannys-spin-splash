"""Three Wicks, the shooter: a brass candelabra all elbows, who flicks hot wax at people. Run: blender -b --python ha_candle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

WAX, WAX_DK, GILT, GILT_DK, GILT_LT = '#fff0e2~rubber', '#f0c8c8~rubber', '#ffc04a~gold', '#c9852e~gold', '#ffe08a~gold'
BONES = {
    'body': ((128, 200, 0), (128, 130, 0), None),
    'top': ((128, 84, 0), (128, 20, 0), 'body'),
    'fire': ((128, 34, 0), (128, 2, 0), 'top'),
    'arm_l': ((94, 150, 0), (44, 130, 14), 'body'),
    'fire_l': ((40, 64, 18), (40, 32, 18), 'arm_l'),
    'arm_r': ((162, 150, 0), (212, 130, 14), 'body'),
    'fire_r': ((216, 64, 18), (216, 32, 18), 'arm_r'),
    'leg_l': ((108, 206, 6), (92, 236, 14), 'body'),
    'leg_r': ((148, 206, 6), (164, 236, 14), 'body'),
    'tail': ((128, 206, -14), (128, 236, -34), 'body'),
}


def stick(m, x, z, y, h, r):
    """A drip pan and its candle, the wax run down one side."""
    m.lathe(x, [(y - 6, 0), (y - 6, r * 1.9), (y, r * 2.1), (y + 6, r * 1.1), (y + 12, r * .7), (y + 12, 0)], lambda i, j: GILT_LT if i == 1 else GILT, 8, z)
    m.tube([(x, y - 2, z, r), (x, y - h, z, r * .96)], lambda i, j: WAX_DK if j in (3, 4) else WAX, 7)
    for a, d in ((-.7, .5), (.8, .75)):
        q = (x + math.sin(a) * r, z + math.cos(a) * r)
        m.tube([(q[0], y - h + 1, q[1], r * .3), (q[0], y - h * (1 - d), q[1], r * .36)], WAX, 4)
    m.tube([(x, y - h - 1, z, 1.8), (x, y - h - 9, z, 1.5)], INK, 4)


def build():
    m = BossModel('ha_candle')
    m.part('body')
    # A pot belly with the face, a ringed neck and a foot.
    pot = Face(m.lathe(128, [(80, 0), (80, 14), (86, 18), (92, 12), (98, 16), (112, 40), (134, 52), (160, 50), (182, 32), (190, 20), (196, 26), (204, 30), (212, 18), (212, 0)],
                             lambda i, j: GILT_LT if i in (1, 9, 10) else (GILT_DK if i in (3, 8) else GILT), 16, 0))
    eyes(m, 128, 130, 46, 20, 18, tilt=26)
    m.ball(pot.front(128, 162, -2), (19, 11, 7), GUM, 10, 4)
    fangs(m, 128, 154, pot.front(128, 155, 5)[2], 30, 4, 8, 1)
    batbow(m, 128, 188, 36, 0.86)
    m.part('top')
    stick(m, 128, 0, 82, 46, 14)
    m.part('fire')
    flame(m, 128, 30, 0, 13, 40, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # its branches are its arms
        m.tube(spline([(X(44), 146, 0, 8), (X(66), 162, 6, 8), (X(92), 146, 14, 7), (X(88), 118, 18, 6.4)], 4), GILT, 7)
        m.ball((X(66), 163, 6), (11, 11, 11), GILT_LT, 7, 4)
        stick(m, X(88), 18, 112, 38, 11)
        m.part(f'fire_{n}')
        flame(m, X(88), 68, 18, 10.5, 32, -s * 4)
        m.part(f'leg_{n}')
        m.tube(spline([(X(16), 206, 4, 8), (X(34), 212, 12, 8), (X(38), 230, 18, 6.4)], 3), GILT_DK, 6)
        m.ball((X(39), 235, 22), (12, 8, 14), GILT, 8, 4)
    m.part('tail')
    m.tube(spline([(128, 206, -8, 8), (128, 212, -28, 8), (128, 230, -36, 6)], 3), GILT_DK, 6)
    m.ball((128, 235, -38), (11, 8, 12), GILT, 7, 4)
    return m


def gutter(p, busy):
    k = (0.8, 1.5, 1.2)[busy]
    return dict(fire=(bend(2 * p, 7 * k), 0, bend(3 * p, 8 * k)), fire_l=(bend(2 * p, 7 * k, .3), 0, bend(3 * p, 9 * k, .4)), fire_r=(bend(2 * p, 7 * k, .6), 0, bend(3 * p, 9 * k, .7)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=4, stride=30, arms=16, tail=8, own=gutter, over_the_top=0.8, throw=(
        dict(body=(-18, 0, 10, 0, 0, -1), arm_r=(-10, -26, 0), arm_l=(0, 14, 0), top=(-12, 0, 0)),
        dict(body=(20, 0, -14, 0, -4, 1), arm_r=(66, 6, 0), arm_l=(10, 0, 0), top=(14, 0, 0)))))
