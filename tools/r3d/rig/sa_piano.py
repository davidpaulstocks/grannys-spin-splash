"""Honky-Tonk Hank, the miniboss: the saloon's upright piano, its keys for teeth and two candle lamps for horns. Run: blender -b --python sa_piano.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

CASE, CASE_DK, CASE_LT, FELT = '#7b2f4a~wood', '#54203a~wood', '#b04f62~wood', '#1f8a84'
IVORY, EBONY = '#fff6dc', INK
BONES = {
    'body': ((128, 214, 0), (128, 130, 0), None),
    'top': ((128, 126, -20), (128, 60, -10), 'body'),
    'lid': ((128, 40, -36), (128, 30, 20), 'top'),
    'keys': ((128, 164, 20), (128, 160, 80), 'body'),
    'tie': ((128, 186, 62), (128, 226, 68), 'body'),
    'arm_l': ((34, 150, 10), (8, 194, 30), 'body'),
    'arm_r': ((222, 150, 10), (248, 194, 30), 'body'),
    'leg_l': ((74, 216, 0), (72, 240, 8), 'body'),
    'leg_r': ((182, 216, 0), (184, 240, 8), 'body'),
}


def build():
    m = RigModel('sa_piano')
    m.part('body')
    m.box((128, 190, -6), (190, 56, 84), CASE, 5)
    m.box((128, 216, -4), (198, 11, 92), CASE_DK, 0)
    m.box((128, 142, -34), (184, 48, 24), CASE_DK, 0)
    for s in (-1, 1):  # cheeks of the keyboard
        m.box((128 + s * 90, 156, 18), (16, 34, 74), CASE_LT, 4)
        m.lathe(128 + s * 88, [(174, 9), (190, 6), (212, 12)], CASE_LT, 6, 48)
    m.box((128, 176, 30), (168, 8, 60), CASE_LT, 0)
    # Pedals.
    for k in (-1, 0, 1):
        m.box((128 + k * 13, 214, 48), (8, 4, 20), GOLD, 0)
    m.part('keys')
    n = 9
    for k in range(n):
        x = 128 + (k - (n - 1) / 2) * 16.6
        m.box((x, 163 - 0.02 * abs(x - 128), 30), (15.4, 15, 60), IVORY, 0)
    for k in range(n - 1):
        if k % 7 in (2, 6):
            continue
        x = 128 + (k - (n - 2) / 2) * 16.6
        m.box((x, 154, 20), (8, 10, 40), EBONY, 0)
    m.part('tie')
    kerchief(m, 128, 176, 58, 60, 50, 0.1)
    m.part('top')
    # The upper case: a face over a dark gap, the fallboard's lower edge hung with a second row of keys.
    m.box((128, 86, -14), (184, 82, 64), CASE, 7)
    m.box((128, 128, -10), (176, 6, 56), '#3a1020', 0)
    m.box((128, 121, 18), (176, 14, 10), CASE_LT, 0)
    for k in range(n):
        x = 128 + (k - (n - 1) / 2) * 16.6
        m.box((x, 134, 18), (15, 17, 9), IVORY, 0)
    m.plate([(60, 60, 19), (60, 108, 19), (196, 108, 19), (196, 60, 19)], 5, FELT, 1)
    for s in (-1, 1):
        # Scrolls and candle lamps.
        m.tube([(128 + s * 70, 104, 24, 3), (128 + s * 80, 92, 26, 4.4), (128 + s * 76, 76, 26, 3.4), (128 + s * 68, 82, 26, 2)], GOLD, 5)
        X = 128 + s * 101
        m.tube([(128 + s * 90, 92, 4, 4), (X, 94, 10, 4), (X, 82, 12, 5)], GOLD, 5)
        m.tube([(X, 82, 12, 9), (X, 78, 12, 9)], GOLD, 6)
        m.tube([(X, 78, 12, 5.6), (X, 56, 12, 5.2)], WHITE, 5)
        m.tube([(X, 55, 12, 4), (X, 47, 12, 6), (X, 32, 12, 1)], '#ffb53a', 5)
        eye(m, 128 + s * 34, 82, 26, 25, s, look=(0, 4), tilt=22)
    m.part('lid')
    m.box((128, 40, -12), (194, 12, 72), CASE_LT, 4)
    # A sheet of music, and a bowler left by the last player.
    m.lathe(170, [(4, 0), (6, 12), (14, 19), (30, 21), (31, 33), (35, 33), (35, 0)], lambda i, j: '#ffd97a' if i == 2 else '#33406e', 10, -10, 0.86)
    for s, n2 in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n2)
        X = lambda d: 128 + s * d
        limb(m, [(X(92), 150, 10, 11), (X(112), 172, 22, 11), (X(114), 190, 34, 11)], CASE_DK, 7)
        m.ball((X(114), 202, 40), (17, 16, 16), WHITE, 7, 4)
        for q in (-1, 0, 1):
            m.tube([(X(114) + q * 9, 202, 50, 5.4), (X(114) + q * 10, 213, 55, 5)], WHITE, 4)
    for s, n2 in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n2)
        boot(m, 128 + s * 55, 235, 4, s, 1.55, spur=False)
    return m


def play(p, busy):
    k = (1, 1.5, 1.2)[busy]
    return dict(keys=(bend(3 * p, 4 * k), 0, 0, 0, 0, bend(3 * p, 1.2)), lid=(-9 * k * abs(bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=16, up=5, lean=3, stride=30, arms=34, own=play, over_the_top=0.5))
