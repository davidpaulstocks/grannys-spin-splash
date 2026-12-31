"""Mush, the carrier: a sledge dog making off with the sledge's gold in his panniers. Run: blender -b --python an_husky.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

COAT, COAT_DK, MASK, STRAP, SACK, SACK_DK, IRIS = '#56689c~fur', '#36426f~fur', '#fff6ea~fur', '#e2344a~leather', '#c98a4a~leather', '#8f5a34~leather', '#58d0ff'
BONES = {
    'body': ((128, 190, -30), (128, 150, 0), None),
    'top': ((128, 132, 34), (128, 74, 44), 'body'),
    'jaw': ((128, 116, 66), (128, 126, 92), 'top'),
    'tail': ((128, 136, -64), (128, 84, -78), 'body'),
    'pack': ((128, 140, -14), (128, 116, -14), 'body'),
    'leg_l': ((104, 176, 26), (102, 234, 32), 'body'),
    'leg_r': ((152, 176, 26), (154, 234, 32), 'body'),
    'hind_l': ((100, 176, -48), (96, 234, -44), 'body'),
    'hind_r': ((156, 176, -48), (160, 234, -44), 'body'),
}


def build():
    m = BossModel('an_husky')
    m.part('body')
    m.tube(spline([(128, 158, 34, 36), (128, 156, 8, 38), (128, 158, -28, 34), (128, 160, -56, 31)], 2), COAT, 10)
    m.ball((128, 162, 38), (32, 36, 27), MASK, 10, 6)
    m.tube([(128 + math.sin(a) * 40, 158 - math.cos(a) * 40, 14, 5) for a in (TAU * j / 12 for j in range(12))], STRAP, 5, 1.0, True)
    m.tube([(96, 140, 32, 5), (112, 160, 62, 5), (128, 168, 68, 5.6), (144, 160, 62, 5), (160, 140, 32, 5)], STRAP, 5)
    m.ball((128, 170, 72), (9, 9, 5), GOLD_, 8, 3)
    m.part('top')
    m.egg((128, 96, 40), (47, 41, 38), COAT, 12, 8)
    for s in (-1, 1):  # the mask: brows and cheeks
        X = lambda d: 128 + s * d
        m.ball((X(20), 106, 56), (26, 24, 22), MASK, 9, 5)
        m.tube([(X(8), 78, 70, 5), (X(20), 66, 66, 6), (X(30), 70, 60, 4)], MASK, 5)
        m.rings([[(X(16), 66, 44), (X(44), 78, 40), (X(38), 74, 26), (X(20), 62, 30)], [(X(24), 44, 42), (X(44), 54, 40), (X(40), 52, 32), (X(26), 42, 34)], [(X(40), 18, 38)]], lambda i, j: COAT_DK)
        m.disc([(X(24), 60, 47), (X(40), 66, 45), (X(38), 34, 42)], '#ffb3b8')
    eyes(m, 128, 90, 72, 20, 15, tilt=28, white='#d8f4ff')
    m.tube([(128, 108, 66, 21), (128, 110, 86, 15)], MASK, 9, 0.85)
    m.ball((128, 101, 99), (10, 7.5, 7), INK, 7, 4)
    m.part('jaw')
    m.ball((128, 123, 72), (17, 9, 17), MAW_, 9, 4)
    m.box((130, 134, 88), (14, 20, 5), TONGUE_, 2, (-18, 0, 6))
    fangs(m, 128, 117, 88, 26, 4, 9, 2)
    m.part('top')
    cap(m, 130, 62, 38, 0.96, 6, 0.1)
    m.part('pack')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.box((X(48), 152, -20), (32, 48, 52), SACK, 7)
        m.box((X(50), 132, -20), (36, 14, 56), SACK_DK, 4)
        m.box((X(56), 140, 9), (12, 12, 5), GOLD_, 1.5)
        for k, (dx, dz) in enumerate(((42, 0), (56, -14), (44, -30))):
            m.turned((X(dx), 124 - (k % 2) * 4, dz), (s * .5, -.6 if k % 2 else -.2, .9), [(-3, 0), (-3, 13), (3, 13), (3, 0)], GOLD_ if k % 2 else GOLD_DK, 9)
    m.part('tail')
    m.tube(spline([(128, 146, -60, 13), (128, 112, -84, 17), (134, 78, -80, 18), (142, 62, -60, 13), (140, 72, -44, 5)], 2), lambda i, j: MASK if i > 5 else COAT, 8)
    for s, a, b in ((-1, 'leg_l', 'hind_l'), (1, 'leg_r', 'hind_r')):
        X = lambda d: 128 + s * d
        for n, x, z in ((a, 24, 28), (b, 28, -46)):
            m.part(n)
            m.tube([(X(x), 172, z, 15), (X(x + 2), 206, z + 2, 11), (X(x + 2), 228, z + 4, 10)], COAT if n == b else MASK, 7)
            m.ball((X(x + 2), 233, z + 10), (14, 9, 17), MASK, 8, 4)
    return m


def trot(p, busy):
    k = (0, 1, 0.3)[busy]
    s = bend(p, 1)
    return dict(hind_l=(-s * 40 * k, 0, 0, 0, 0, max(0.0, -s) * 3 * k), hind_r=(s * 40 * k, 0, 0, 0, 0, max(0.0, s) * 3 * k), jaw=(6 + bend(2 * p, 7), 0, 0), pack=(0, bend(2 * p, 4 * (.3 + k)), 0, 0, 0, 1.6 * k * abs(s)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=4, stride=40, tail=22, own=trot, over_the_top=0.7, throw=(
        dict(body=(-16, 0, 0, 0, 4, 0), top=(-14, 0, 0), jaw=(20, 0, 0), leg_l=(-30, 0, 0), leg_r=(-30, 0, 0)),
        dict(body=(16, 0, 0, 0, -8, 3), top=(10, 0, 0), jaw=(26, 0, 0), leg_l=(40, 0, 0), leg_r=(40, 0, 0)))))
