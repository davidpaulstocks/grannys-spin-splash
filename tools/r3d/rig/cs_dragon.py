"""Hiccup, the shooter: the castle's dragon, not long out of the egg and unable to hold his fire. Run: blender -b --python cs_dragon.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BODY_, BODY_DK, BODY_LT, BELLY_, WEB, HORN = '#4fc79a~wet', '#2a8f7c~wet', '#86e2b8~wet', '#fff0c8', '#ffb46a', '#fff3dc'
BONES = {
    'body': ((128, 192, 0), (128, 150, 0), None),
    'top': ((128, 126, 8), (128, 70, 16), 'body'),
    'jaw': ((128, 104, 30), (128, 112, 80), 'top'),
    'arm_l': ((104, 142, -18), (50, 90, -30), 'body'),
    'arm_r': ((152, 142, -18), (206, 90, -30), 'body'),
    'tail': ((128, 194, -24), (170, 214, -50), 'body'),
    'tip': ((172, 214, -50), (218, 190, -40), 'tail'),
    'leg_l': ((108, 196, 6), (102, 226, 14), 'body'),
    'leg_r': ((148, 196, 6), (154, 226, 14), 'body'),
}


def build():
    m = BossModel('cs_dragon')
    m.part('body')
    m.egg((128, 172, -2), (40, 40, 37), BODY_, 10, 6)
    m.ball((128, 176, 10), (29, 33, 29), BELLY_, 9, 5)
    for k in range(3):
        y = 168 + k * 13
        m.tube([(128 - 20 + k * 2, y, 32 - k, 1.6), (128, y + 3, 40 - k * 2, 1.6), (128 + 20 - k * 2, y, 32 - k, 1.6)], '#e8c98a', 3)
    tabard(m, 128, 137, 4, 27, 34, 0.95, 20)
    for s in (-1, 1):  # small arms, held up like a boxer's
        m.tube([(128 + s * 34, 156, 18, 8), (128 + s * 40, 160, 34, 7), (128 + s * 30, 150, 46, 7)], BODY_, 6)
        for d in (-1, 0, 1):
            m.ball((128 + s * 30 + d * 5, 145, 51), (2.6, 4, 3), HORN, 4, 2)
    m.part('top')
    head = m.egg((128, 80, 10), (46, 40, 40), BODY_, 11, 6)
    m.ball((128, 94, 42), (33, 18, 30), BODY_LT, 10, 5)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(12), 82, 67), (7, 6, 6), BODY_, 6, 3)
        m.ball((X(12), 81, 72), (3.4, 3, 2.6), DARK, 5, 3)
        m.tube(spline([(X(24), 50, 4, 10), (X(36), 28, -4, 8), (X(34), 6, -8, 2)], 4), lambda i, j: HORN if i % 3 else '#e2c79a', 5)
        for k in range(3):  # frilled ears
            m.tube([(X(42), 82, 0, 7), (X(68 - k * 5), 66 + k * 17, -8, 2)], WEB if k % 2 else BODY_DK, 4, 0.5)
        fang(m, X(17), 105, 62, 9, 12, WHITE)
        fang(m, X(27), 103, 52, 7, 9, WHITE)
    eyes(m, 128, 66, 42, 20, 17, tilt=28, white='#fff6c8')
    for k in range(4):
        spike(m, (128, 46 + k * 4, 14 - k * 17), (128, 24 + k * 9, 4 - k * 24), 9, '#ff7f3e', 4)
    m.part('jaw')
    m.ball((128, 107, 38), (28, 9, 27), BODY_, 9, 4)
    m.ball((128, 103, 40), (22, 6, 24), GUM, 8, 3)
    # The hiccup itself, sitting on his tongue.
    m.tube(spline([(128, 101, 50, 9), (128, 96, 66, 10), (131, 86, 76, 2)], 4), '#ff8a2e', 6)
    m.tube([(128, 100, 60, 5), (129, 92, 74, 2)], '#ffe06a', 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # wings
        root, wrist = (X(22), 142, -18), (X(74), 74, -30)
        m.tube([(*root, 7), (X(48), 100, -28, 6.4), (*wrist, 5)], BODY_DK, 6)
        tips = [(X(122), 92, -26), (X(118), 126, -22), (X(92), 146, -20), (X(58), 156, -20)]
        for t in tips[:3]:
            m.tube([(*wrist, 4), (*t, 1.8)], BODY_DK, 4)
        edge = [wrist, tips[0], (X(110), 108, -23), tips[1], (X(98), 130, -20), tips[2], (X(72), 142, -20), tips[3], root]
        m.plate([(x, y, z + 1.5) for x, y, z in edge][::s], 3, WEB, 0)
        m.ball(wrist, 6.4, HORN, 4, 2)
        m.part(f'leg_{n}')
        m.ball((X(24), 202, 4), (17, 18, 18), BODY_, 7, 4)
        m.ball((X(28), 224, 14), (14, 9, 18), BODY_, 7, 4)
        for d in (-1, 0, 1):
            m.ball((X(28) + d * 8, 228, 30 - abs(d) * 3), (4, 4, 5), HORN, 4, 2)
    m.part('tail')
    m.tube(spline([(128, 196, -20, 21), (148, 212, -40, 16), (174, 214, -52, 11)], 4), BODY_, 7)
    m.part('tip')
    m.tube(spline([(172, 214, -52, 11), (200, 208, -50, 8), (214, 188, -44, 5)], 3), BODY_, 6)
    m.plate([(214, 192, -40), (200, 176, -40), (222, 154, -40), (234, 180, -40)], 6, '#ff7f3e', 1)
    return m


def hic(p, busy):
    k = (0.8, 1.2, 0.8)[busy]
    t = max(0.0, math.sin((p - .1) * TAU)) ** 6
    return dict(jaw=(6 + 22 * t, 0, 0), top=(-10 * t, 0, 0), tip=(0, bend(p, 16 * k, .3), bend(p, 14 * k, .2)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=38, own=hic, tail=14, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 3, 3), top=(-24, 0, 0), jaw=(2, 0, 0), arm_l=(0, 50, 0), arm_r=(0, -50, 0)),
        dict(body=(26, 0, 0, 0, -6, -2), top=(20, 0, 0), jaw=(40, 0, 0), arm_l=(0, -30, 0), arm_r=(0, 30, 0)))))
