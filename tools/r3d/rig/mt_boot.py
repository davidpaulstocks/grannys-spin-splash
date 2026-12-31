"""Trudge, the fodder: a lost hiking boot whose sole has come away, hobnails for teeth, its lace ends for fists and snow still in the top.
Run: blender -b --python mt_boot.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

HIDE, HIDE_DK, HIDE_LT, SOLE, LACE = '#a4562f~leather', '#6e3524~leather', '#cf8248~leather', '#3c3450~rubber', '#ff5a4e'
BONES = {
    'body': ((128, 206, -20), (128, 120, -10), None),
    'jaw': ((128, 184, -44), (128, 196, 70), 'body'),
    'top': ((128, 88, 0), (128, 40, 10), 'body'),
    'arm_l': ((86, 104, 26), (40, 120, 44), 'body'),
    'arm_r': ((170, 104, 26), (216, 120, 44), 'body'),
    'leg_l': ((106, 200, -26), (102, 240, -14), 'body'),
    'leg_r': ((150, 200, -26), (154, 240, -14), 'body'),
}


def build():
    m = BossModel('mt_boot')
    m.part('body')
    m.lathe(128, [(74, 0), (76, 34), (70, 42), (66, 47), (72, 51), (104, 48), (136, 50), (166, 52), (176, 0)], lambda i, j: DARK if i < 2 else (HIDE_LT if i == 3 else HIDE), 12, -14, 0.95)
    cap = m.egg((128, 146, 24), (52, 38, 56), HIDE, 12, 7)
    m.ball((128, 158, 46), (45, 25, 38), HIDE_DK, 9, 4)  # a scuffed toe cap
    for s in (-1, 1):
        m.tube([(128 + s * 47, 96, 14, 4), (128 + s * 52, 124, 2, 4.6), (128 + s * 49, 156, -14, 4)], HIDE_LT, 5)
    eyes(m, 128, 124, 62, 22, 16, tilt=26)
    for i in range(6):  # hobnails in the upper
        a = math.radians(-60 + i * 24)
        fang(m, 128 + math.sin(a) * 45, 166, 34 + math.cos(a) * 46, 13, 17, '#e9eef7', 8)
    m.part('jaw')  # the sole, hanging open
    m.tube([(128, 194, -46, 34), (128, 194, -10, 46), (128, 194, 36, 52), (128, 193, 74, 40), (128, 191, 88, 20)], SOLE, 9, 0.22)
    m.tube([(128, 187, -20, 38), (128, 187, 34, 46), (128, 187, 72, 34)], GUM, 10, 0.14)
    m.tube(spline([(128, 184, 0, 19), (128, 178, 40, 21), (128, 182, 76, 17), (128, 194, 94, 9)], 3), '#f58a9c', 8, 0.36)
    for k in range(5):  # lugs
        for s in (-1, 1):
            m.box((128 + s * (34 + 6 * math.sin(k * .8)), 203, -30 + k * 26), (20, 9, 14), SOLE, 0)
    for i in range(5):
        a = math.radians(-56 + i * 28)
        fang(m, 128 + math.sin(a) * 45, 188, 38 + math.cos(a) * 44, 12, -15, '#e9eef7', 8)
    m.part('top')  # the tongue and its laces, snow in the cuff
    m.tube([(128, 104, 34, 22), (128, 72, 38, 27), (128, 40, 34, 23)], HIDE_LT, 9, 0.34)
    for y in (94, 76, 58):
        for s in (-1, 1):
            m.tube([(128 - s * 27, y + 8, 42, 3.6), (128, y, 50, 4), (128 + s * 27, y - 8, 42, 3.6)], LACE, 4)
            m.ball((128 + s * 27, y - 8, 42), (4.6, 4.6, 3.6), BRASS, 6, 3)
    snowcap(m, 128, 66, -18, 34, 24)
    m.part('body')
    scrap(m, 128, 88, -8, 50, 40, 0.92, 0.95)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube(spline([(X(40), 100, 28, 5), (X(66), 86, 38, 5), (X(84), 104, 44, 5), (X(94), 122, 46, 5)], 4), LACE, 5)
        m.ball((X(96), 130, 47), (12, 13, 11), LACE, 7, 4)
        m.part(f'leg_{n}')
        m.tube([(X(24), 196, -28, 10), (X(26), 224, -22, 9)], '#5b6fa8', 6)
        paw(m, X(27), 244, -26, 1.15, '#6f86c4', '#8fa4dc')
    return m


def flap(p, busy):
    k = (6, 20, 12)[busy]
    return dict(jaw=(4 + k * max(0.0, bend(2 * p, 1, .1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=5, stride=40, own=flap))
