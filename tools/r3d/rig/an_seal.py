"""Slippery Pup, the sneak: a seal pup with an innocent face he puts on for the grown-ups, a stolen coin balanced on his head. Run: blender -b --python an_seal.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

HIDE, HIDE_DK, HIDE_LT, SPOT, PAW = '#7a78c2~wet', '#514f95~wet', '#f4ecff~wet', '#5a58a4', '#ff9dba~wet'
BONES = {
    'body': ((128, 214, -10), (128, 150, 0), None),
    'top': ((128, 126, 12), (128, 66, 20), 'body'),
    'coin': ((128, 62, 26), (128, 20, 26), 'top'),
    'tail': ((132, 208, -44), (150, 214, -92), 'body'),
    'arm_l': ((86, 176, 16), (54, 222, 34), 'body'),
    'arm_r': ((170, 176, 16), (202, 222, 34), 'body'),
    'tie': ((128, 140, 40), (128, 176, 48), 'body'),
}


def build():
    m = BossModel('an_seal')
    m.part('body')
    m.tube(spline([(128, 126, 6, 40), (128, 158, 6, 50), (128, 192, 0, 52), (128, 214, -22, 40)], 3), HIDE, 13, 0.95)
    belly = m.egg((128, 176, 24), (41, 48, 41), HIDE_LT, 12, 7)
    m.part('top')
    head = m.egg((128, 98, 14), (48, 42, 42), HIDE, 14, 8)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        for x, y, r in ((34, 74, 6), (24, 66, 4), (41, 90, 4)):
            m.ball(head.front(X(x), y, -.8), (r, r * .9, 2.6), SPOT, 6, 3)
        m.ball((X(12), 112, 52), (17, 13, 13), HIDE_LT, 9, 5)
        for d in (-1, 0, 1):
            m.tube([(X(20), 110 + d * 5, 60, 1.5), (X(50), 106 + d * 12, 60, 1)], INK, 3)
        m.ball(head.front(X(37), 108, -1), (8, 5, 3), PAW, 6, 3)
    m.ball((128, 101, 64), (11, 8, 8), INK, 8, 4)
    eyes(m, 128, 90, 50, 24, 17, tilt=20)
    m.ball((128, 125, 54), (13, 7, 6), MAW_, 8, 3)
    fang(m, 121, 121, 60, 7, 9)
    fang(m, 135, 121, 60, 7, 9)
    m.part('coin')
    coin(m, (128, 32, 26), 27)
    m.part('tie')
    scarf(m, 128, 138, 6, 42, 0.95, 0.95, out=13)
    m.part('tail')
    m.tube([(128, 208, -40, 34), (138, 216, -72, 20), (146, 218, -90, 12)], HIDE, 10, 0.8)
    for s in (-1, 1):
        m.tube([(146, 218, -88, 9), (148 + s * 20, 216, -108, 12), (150 + s * 32, 212, -122, 3)], HIDE_DK, 6, 0.4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        flipper(m, s, [(38, 176, 16, 14), (58, 202, 26, 16), (72, 224, 38, 14), (82, 232, 48, 6)], HIDE, HIDE_DK, 0.5)
        for d in (-1, 0, 1):
            m.ball((128 + s * (76 + d * 7), 234, 46 + abs(d) * -5), (5, 4, 7), PAW, 5, 3)
    return m


def balance(p, busy):
    k = (0.7, 1.1, 1.4)[busy]
    return dict(coin=(0, 0, bend(p, 10 * k), bend(p, 1.4 * k), 0, 1.6 * k * abs(bend(2 * p, 1))), top=(-4, 0, bend(p, 6 * k, .5)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, lean=8, arms=10, tail=26, own=balance, throw=(
        dict(body=(-14, 0, 0, 0, 3, 0), top=(-24, 0, 0), coin=(0, 0, 0, 0, 0, 14), arm_l=(0, 50, 0), arm_r=(0, -50, 0)),
        dict(body=(20, 0, 0, 0, -6, 1), top=(24, 0, 0), coin=(0, 0, 0, 0, -6, -2), arm_l=(30, 0, 0), arm_r=(30, 0, 0)))))
