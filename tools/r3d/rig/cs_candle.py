"""Wick, the fodder: a stub of candle in its brass holder, very short of temper; its flame leans with every hop. Run: blender -b --python cs_candle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 214, 0), (128, 130, 0), None),
    'tail': ((128, 66, 0), (128, 20, 0), 'body'),
    'leg_l': ((102, 212, 0), (96, 236, 6), 'body'),
    'leg_r': ((154, 212, 0), (160, 236, 6), 'body'),
    'arm_l': ((82, 146, 8), (46, 160, 22), 'body'),
    'arm_r': ((174, 146, 8), (210, 160, 22), 'body'),
}
WAX, WAX_DK, WAX_LT = '#fff0d2~rubber', '#ecd0a4~rubber', '#fffaf0~rubber'


def build():
    m = BossModel('cs_candle')
    m.part('body')
    wax = Face(m.lathe(128, [(70, 0), (66, 26), (60, 38), (66, 46), (84, 47), (150, 48), (198, 50), (200, 0)], lambda i, j: WAX_LT if i < 3 else WAX, 14, 0))
    # Wax run down over its edge, a lock of it over one eye.
    for a, l, r in ((-0.75, 44, 9), (-1.35, 66, 8), (0.6, 24, 8), (1.2, 58, 9), (2.2, 40, 9), (3.3, 60, 9), (4.2, 36, 9)):
        x, z = 128 + math.sin(a) * 46, math.cos(a) * 46
        m.tube([(x, 64, z, r), (x + math.sin(a) * 3, 64 + l * .6, z + math.cos(a) * 3, r * .72), (x + math.sin(a) * 3, 64 + l, z + math.cos(a) * 3, r * .98)], WAX_LT, 6)
    eyes(m, 128, 112, 42, 20, 18, tilt=28)
    # A round shout, not a grin.
    m.ball(wax.front(128, 150, -2), (17, 14, 7), GUM, 9, 4)
    fangs(m, 128, 138, wax.front(128, 138, 5)[2], 26, 3, 8)
    m.ball(wax.front(128, 158, 3), (10, 5, 4), '#ff8fa0', 7, 3)
    tabard(m, 128, 178, 0, 50, 30, 1.0, 30)
    # The holder: a dish and its ring.
    m.lathe(128, [(196, 0), (196, 56), (190, 78), (194, 82), (208, 70), (218, 48), (219, 0)], lambda i, j: '#ffe08a~gold' if i in (1, 2) else BRASS, 16, 0)
    m.tube([(214 + math.cos(a) * 17, 206 + math.sin(a) * 17, 0, 5) for a in (TAU * j / 10 for j in range(10))], BRASS_DK, 5, 1.0, True)
    m.part('tail')
    m.tube([(128, 72, 0, 3), (129, 56, 0, 2.6)], DARK, 5)
    m.tube(spline([(128, 60, 0, 13), (124, 42, 0, 23), (130, 20, 0, 16), (124, -4, 0, 2)], 5), lambda i, j: '#ff8a2e~wet' if i < 9 else '#ffb43a~wet', 9)
    m.tube(spline([(128, 60, 14, 8), (126, 46, 18, 11), (130, 32, 14, 3)], 4), '#ffe98a~wet', 7)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        arm(m, (X(44), 142, 8), (X(72), 156, 18), (X(86), 136, 32), 7.5, WAX_DK, WAX_LT, 1.7)
        m.part(f'leg_{n}')
        leg(m, s, X(26), X(32), 212, 240, STEEL_DK, 8, 1.0)
    return m


def lick(p, busy):
    return dict(tail=(bend(2 * p, 5), 0, bend(2 * p, 8, .3) + bend(p, 5)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=4, lean=5, tail=20, own=lick))
