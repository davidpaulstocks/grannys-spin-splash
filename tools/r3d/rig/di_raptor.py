"""Nippy, the gang's thief: a small orange raptor with blue bars, a crest and somebody's coin. Run: blender -b --python di_raptor.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, BELLY, BAR = '#f5893d', '#cf6428', '#ffab63', '#ffe3b0', '#3f7fc4'
BONES = {
    'body': ((128, 196, 0), (128, 130, 0), None),
    'top': ((128, 120, 18), (128, 60, 24), 'body'),
    'jaw': ((128, 100, 40), (128, 108, 90), 'top'),
    'tie': ((128, 130, 36), (128, 176, 44), 'body'),
    'arm_l': ((98, 146, 22), (72, 160, 52), 'body'),
    'arm_r': ((158, 146, 22), (184, 160, 52), 'body'),
    'leg_l': ((104, 186, 0), (98, 238, 10), 'body'),
    'leg_r': ((152, 186, 0), (158, 238, 10), 'body'),
    'tail': ((128, 178, -30), (150, 150, -96), 'body'),
}


def build():
    m = RigModel('di_raptor')
    m.part('body')
    m.ball((128, 166, 0), (38, 42, 40), SKIN, 10, 6)
    m.ball((128, 172, 15), (27, 34, 30), BELLY, 8, 4)
    m.tube([(128, 146, 6, 24), (128, 122, 16, 20), (128, 108, 20, 18)], SKIN, 9)
    for k in range(2):  # bars down his back
        y = 146 + k * 22
        m.tube([(128 - 38, y + 10, 8, 2), (128 - 40, y, -8, 5), (128, y - 6, -38, 6), (128 + 40, y, -8, 5), (128 + 38, y + 10, 8, 2)], BAR, 4, 0.6)
    m.part('top')
    m.ball((128, 78, 22), (40, 34, 36), SKIN, 10, 7)
    m.tube([(128, 84, 40, 25), (128, 90, 66, 20), (128, 93, 84, 14)], SKIN, 9, 0.8)
    for s in (-1, 1):
        m.ball((128 + s * 7, 84, 94), (2.4, 2.2, 2), DOT, 5, 2)
        m.tube([(128 + s * 36, 66, 26, 3), (128 + s * 39, 84, 16, 5), (128 + s * 33, 100, 14, 2)], BAR, 4, 0.7)
    fangs(m, 128, 101, 80, 26, 4, 9, 4)
    eyes(m, 128, 64, 48, 21, 15.5, look=(0, 3), tilt=26)
    # A crest of feathers, blue tipped.
    for k in range(5):
        a = (k - 2) * 0.36
        x, y = 128 + math.sin(a) * 26, 50 - math.cos(a) * 6
        tip = (128 + math.sin(a) * 62, 50 - math.cos(a) * 48, -14)
        q = [(p + r) / 2 for p, r in zip((x, y, 12), tip)]
        m.tube([(x, y, 14, 5), (*q, 8.5), (*tip, 2)], BAR if k % 2 == 0 else SKIN_L, 4, 0.4)
    m.part('jaw')
    m.tube([(128, 104, 38, 18), (128, 110, 62, 15), (128, 111, 78, 10)], SKIN_D, 8, 0.7)
    m.ball((128, 103, 62), (13, 5, 20), MAW, 7, 3)
    m.part('tie')
    hide(m, 128, 130, 14, 25, 42)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(30), 146, 22, 9), (X(48), 160, 34, 7.5), (X(52), 156, 52, 7)], SKIN_D, 7)
        for k in (-1, 1):
            m.tube([(X(52), 154 + k * 5, 54, 3.8), (X(50), 152 + k * 6, 66, 2.6)], CLAW, 4)
    m.part('arm_r')
    m.disc([(180 + math.sin(TAU * j / 12) * 18, 140 + math.cos(TAU * j / 12) * 18, 66) for j in range(12)], GOLD)
    m.tube([(180 + math.sin(TAU * j / 12) * 18, 140 + math.cos(TAU * j / 12) * 18, 65, 3) for j in range(12)], GOLD_DK, 3, 1.0, True)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(26), 184, 0, 19), (X(33), 200, 8, 14), (X(30), 214, -6, 8), (X(32), 230, 2, 7)], SKIN, 6)
        foot(m, X(32), 240, 0, s, SKIN_D, 0.84)
        spike(m, (X(19), 230, 18), (X(18), 214, 30), 4.4, CLAW)
    m.part('tail')
    pts = spline([(128, 172, -26, 22), (132, 172, -54, 16), (146, 160, -80, 10), (166, 140, -98, 2)], 6)
    m.tube(pts, lambda i, j: BAR if i % 2 else SKIN, 6)
    return m


def twitch(p, busy):
    k = (1, 1.3, .6)[busy]
    return dict(top=(bend(2 * p, 4 * k), bend(p, 16 * (busy == 0), .1), 0), jaw=(8 * k * max(0.0, bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=8, lean=12, stride=46, arms=16, tail=22, own=twitch, extra=lambda n: {} if n == 'rest' else dict(jaw=(20, 0, 0))))
