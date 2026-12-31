"""Crumbs: a gull that patrols the boundary for cucumber sandwiches, the club's cap over one eye. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

DOWN, DOWN_DK, SLATE, TIP, BILL = '#fbf7ee~fur', '#d5d6de~fur', '#8fa3bd~fur', '#39415c~fur', '#ffb52c'
BONES = {
    'body': ((128, 150, 0), (128, 110, 0), None),
    'head': ((128, 122, 16), (128, 66, 24), 'body'),
    'wing_l': ((92, 134, -4), (44, 104, -12), 'body'),
    'tipw_l': ((50, 108, -10), (6, 128, -16), 'wing_l'),
    'wing_r': ((164, 134, -4), (212, 104, -12), 'body'),
    'tipw_r': ((206, 108, -10), (250, 128, -16), 'wing_r'),
    'feet': ((128, 190, 4), (128, 226, 12), 'body'),
    'lunch': ((128, 108, 70), (128, 140, 78), 'head'),
}


def build():
    m = BossModel('cr_gull')
    m.part('body')
    m.egg((128, 160, -4), (42, 40, 46), DOWN, 12, 7)
    m.ball((128, 150, -18), (40, 32, 42), SLATE, 10, 5)
    for d in (-1, 0, 1):
        m.tube([(128 + d * 9, 170, -42, 13), (128 + d * 17, 176, -74, 5)], DOWN_DK, 6, 0.5)
    m.part('head')
    on = m.egg((128, 92, 22), (43, 38, 37), DOWN, 13, 8)
    cross_eyes(m, on, 86, 19, 14.5, tilt=24, brow='#39415c')
    m.tube(spline([(128, 104, 50, 13), (128, 103, 72, 11), (128, 108, 88, 7), (128, 117, 91, 2)], 5), BILL, 9, 0.8)
    m.tube([(128, 113, 50, 9), (128, 119, 70, 7), (128, 121, 78, 3)], '#d98a1e', 8, 0.6)
    m.ball((128, 112, 85), (4, 4, 4), CHERRY, 6, 3)
    cap(m, 128, 68, 20, 35, 0.78)
    m.part('lunch')  # a cucumber sandwich, crusts off
    for k, c in enumerate(('#fff3d2', '#8fce6a', '#fff3d2')):
        z = 66 + k * 5.5
        m.plate([(98, 112, z), (160, 112, z), (129, 150, z)], 6, c, 0.8)
    m.ball((110, 126, 80), (4, 4, 2), '#ffffff', 5, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'wing_{n}')
        m.tube([(X(28), 140, -4, 14), (X(54), 118, -10, 19), (X(82), 108, -12, 15)], lambda i, j: SLATE if j in (0, 1, 2, 3) else DOWN, 8, 0.42)
        for k in range(4):
            m.tube([(X(42 + k * 11), 124 - k * 3, -10, 10), (X(46 + k * 12), 152 - k * 5, -12, 5)], DOWN if k % 2 else DOWN_DK, 5, 0.4)
        m.part(f'tipw_{n}')
        m.tube([(X(78), 109, -12, 14), (X(100), 112, -16, 11), (X(119), 124, -18, 4)], SLATE, 8, 0.42)
        for k in range(3):
            m.tube([(X(88 + k * 11), 114 + k * 2, -14, 9), (X(94 + k * 12), 138 - k * 1, -18, 3)], TIP, 5, 0.4)
    m.part('feet')
    for s in (-1, 1):
        x = 128 + s * 15
        m.tube([(x, 192, 4, 4.5), (x + s * 2, 214, 8, 4)], BILL, 5)
        for d in (-1, 0, 1):
            m.tube([(x + s * 2, 214, 8, 4.5), (x + s * 2 + d * 9, 229, 20 - abs(d) * 4, 3)], BILL, 5, 0.6)
    return m


def clips():
    def beat(p, k):
        w, t = sw(p, 30 * k), sw(p, 34 * k, -.2)
        return dict(wing_l=(0, w, 0), tipw_l=(0, t, 0), wing_r=(0, -w, 0), tipw_r=(0, -t, 0))
    kin = {'feet': (14, 0, 6, .3), 'lunch': (10, 6, 0, .2)}
    return flyers(kin, beat, length=12, step=1, lean=16, bob=2.2, head=True, slow=18, strike=once(18, [
        (0, beat(0, 1)),
        (6, over(beat(.25, 1.6), dict(body=(-28, 0, 0, 0, 3, 3), head=(-24, 0, 0), feet=(-30, 0, 0), lunch=(-20, 0, 0)))),
        (9, over(beat(.7, 1.5), dict(body=(42, 0, 0, 0, -7, -3), head=(30, 0, 0), feet=(30, 0, 0), lunch=(40, 0, 0)))),
        (18, beat(0, 1)),
    ]))


if __name__ == '__main__':
    done(build, BONES, clips())
