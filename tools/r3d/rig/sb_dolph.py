"""Skip Splash, the second flyer: a dolphin gone to the bad, all snout and smirk, doing tricks for coins. Run: blender -b --python sb_dolph.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

HIDE, HIDE_DK, HIDE_LT, BEL = '#8d84c9~wet', '#5f569c~wet', '#b9b1ea~wet', '#fdf3ea~wet'
BONES = {
    'body': ((128, 170, 0), (128, 110, 0), None),
    'top': ((128, 104, 6), (128, 50, 12), 'body'),
    'jaw': ((128, 92, 40), (128, 98, 90), 'top'),
    'arm_l': ((92, 136, 8), (48, 168, 14), 'body'),
    'arm_r': ((164, 136, 8), (208, 168, 14), 'body'),
    'fin': ((128, 130, -30), (128, 104, -64), 'body'),
    'tail': ((128, 184, -8), (128, 216, -34), 'body'),
    'fluke': ((128, 216, -34), (128, 226, -70), 'tail'),
}


def build():
    m = BossModel('sb_dolph')
    m.part('body')
    m.tube(spline([(128, 104, 0, 34), (128, 132, -2, 40), (128, 162, -4, 36), (128, 188, -10, 25)], 4), HIDE, 12, 0.9)
    m.tube(spline([(128, 118, 14, 26), (128, 146, 14, 29), (128, 172, 9, 24), (128, 192, 0, 14)], 3), BEL, 9, 0.9)
    jacket(m, 128, 118, 2, 34, 0.95, 42, 0.9)
    m.part('top')
    m.egg((128, 70, 4), (43, 39, 40), HIDE, 13, 8)
    m.ball((128, 54, 22), (32, 24, 26), HIDE_LT, 10, 5)  # the melon of his brow
    # The snout, long and turned up.
    m.tube(spline([(128, 86, 34, 25), (128, 88, 58, 20), (128, 86, 80, 16), (128, 84, 92, 10)], 3), HIDE, 10, 0.62)
    for s in (-1, 1):  # the smirk line
        m.tube([(128 + s * 36, 74, 28, 2), (128 + s * 26, 92, 46, 2.2), (128 + s * 17, 96, 74, 2), (128 + s * 7, 95, 90, 1.8)], INK, 4)
    eyes(m, 128, 54, 42, 25, 19, tilt=26, white='#fff8e6')
    lamp(m, 128, 34, 8, 1.1, 0, 30)
    m.part('jaw')
    m.tube([(128, 99, 30, 18), (128, 104, 54, 14), (128, 103, 76, 9)], BEL, 9, 0.6)
    fangs(m, 128, 100, 76, 22, 3, -8, 3)
    m.part('fin')
    m.rings([[(120, 126, -30), (136, 126, -30), (134, 150, -36), (122, 150, -36)], [(124, 104, -56), (132, 104, -56), (131, 122, -58), (125, 122, -58)], [(128, 98, -80)]], HIDE_DK)
    m.part('tail')
    m.tube([(128, 182, -8, 26), (128, 202, -20, 18), (128, 216, -36, 11)], HIDE, 9, 0.85)
    m.part('fluke')
    for s in (-1, 1):
        m.tube([(128, 214, -36, 10), (128 + s * 26, 224, -46, 13), (128 + s * 52, 234, -66, 4)], HIDE_DK, 7, 0.36)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        m.tube([(128 + s * 34, 136, 8, 11), (128 + s * 58, 152, 14, 14), (128 + s * 84, 176, 16, 5)], HIDE_DK, 8, 0.42)
    return m


def swim(p, busy):
    k = (0.7, 1.3, 1)[busy]
    return dict(tail=(bend(2 * p, 18 * k), 0, bend(p, 8)), fluke=(bend(2 * p, 34 * k, -.12), 0, 0), jaw=(4 + bend(2 * p, 6), 0, 0), fin=(0, bend(p, 8), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=30, own=swim, over_the_top=0.8, throw=(
        dict(body=(-30, 0, 0, 0, 4, 2), top=(-16, 0, 0), jaw=(26, 0, 0), tail=(-30, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(34, 0, 0, 0, -6, -2), top=(14, 0, 0), tail=(40, 0, 0), arm_l=(0, -30, 0), arm_r=(0, 30, 0)))))
