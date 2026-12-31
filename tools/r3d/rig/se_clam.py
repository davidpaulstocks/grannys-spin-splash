"""Clamantha, the miniboss: a giant clam with a temper, a pearl on her tongue that she is not going to share. Her lid claps as she goes.
Run: blender -b --python se_clam.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

RIB, RIB_D, RIM, NACRE, NACRE_D, FLESH, FLESH_D, PEARL = '#6f78d8~wet', '#4a50ac~wet', '#c4b8ff~wet', '#ffd9ea~wet', '#e6a9cf~wet', '#ff7fa8~wet', '#d34f86~wet', '#fffdf2~wet'
BONES = {
    'body': ((128, 200, 0), (128, 150, 0), None),
    'top': ((128, 154, -44), (128, 60, -60), 'body'),
    'jaw': ((128, 168, 20), (128, 176, 70), 'body'),
    'tie': ((128, 98, 0), (128, 64, 4), 'body'),
    'arm_l': ((60, 172, 20), (20, 150, 40), 'body'),
    'arm_r': ((196, 172, 20), (236, 150, 40), 'body'),
    'leg_l': ((98, 206, 10), (90, 234, 16), 'body'),
    'leg_r': ((158, 206, 10), (166, 234, 16), 'body'),
}


def build():
    m = BossModel('se_clam')
    m.part('body')
    # The lower shell: a bowl to the eye. The upper one stands open behind her face.
    valve(m, (128, 200, -50), (0, -0.42, 1), (0, 1, 0.42), (1, 0, 0), 122, 96, 62, (RIB, RIB_D), RIM, NACRE_D, 5, 5, 7)
    face = m.egg((128, 136, -8), (56, 48, 40), FLESH, 12, 7)
    # A frilled mantle all round her.
    m.tube([(128 + math.sin(a) * (70 + (4 if j % 2 else -4)), 166 + (4 if j % 2 else -3) - 7 * math.cos(a), math.cos(a) * 52, 9) for j, a in enumerate(TAU * j / 18 for j in range(18))], lambda i, j: FLESH_D if i % 2 else FLESH, 5, 0.8, True)
    eyes(m, 128, 114, 30, 26, 21, tilt=24)
    for s in (-1, 1):
        for k in (0, 1, 2):
            m.tube([(128 + s * (45 + k * 2), 108 + k * 7, 30, 2.6), (128 + s * (58 + k), 100 + k * 11, 32, 1.6)], INK, 4)
    grin(m, face, 128, 143, 38, 20, 6, 2.0)
    m.part('jaw')
    m.tube(spline([(128, 158, 24, 14), (128, 160, 42, 17), (128, 164, 62, 15), (128, 176, 78, 9)], 6), '#ff9cc0~wet', 8, 0.45)
    m.ball((128, 170, 82), 18, PEARL, 11, 7)
    m.ball((122, 162, 96), (5, 4, 3), '#ffffff', 6, 3)
    m.part('top')
    valve(m, (128, 158, -46), (0, -1, -0.12), (0, -0.12, -1), (1, 0, 0), 142, 104, 46, (RIB, RIB_D), RIM, (NACRE, NACRE_D), 6, 6, 8)
    m.part('tie')
    lure(m, 128, 92, 0, 1.0, 1, 1.0)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        m.tube([(128 + s * 64, 174, 22, 12), (128 + s * 90, 172, 36, 11), (128 + s * 100, 150, 44, 10)], FLESH, 7)
        m.ball((128 + s * 102, 140, 46), (16, 16, 15), '#fffaf0~rubber', 8, 5)
        m.part(f'leg_{k}')
        m.tube([(128 + s * 32, 204, 8, 15), (128 + s * 36, 226, 12, 13)], FLESH_D, 7)
        m.ball((128 + s * 38, 234, 18), (19, 9, 23), '#3a3f8c~rubber', 8, 4)
    return m


def clap(p, busy):
    k = (0.5, 1.2, 0.9)[busy]
    return dict(top=(16 * k * abs(bend(p, 1)), 0, bend(p, 3)), jaw=(bend(2 * p, 6 * k), 0, bend(p, 5 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=5, lean=3, arms=16, own=clap, throw=(
        dict(body=(-16, 0, 0, 0, 2, -2), top=(-26, 0, 0), jaw=(-14, 0, 0), arm_l=(-30, 60, 0), arm_r=(-30, -60, 0)),
        dict(body=(20, 0, 0, 0, -4, 2), top=(44, 0, 0), jaw=(20, 0, 0), arm_l=(50, 10, 0), arm_r=(50, -10, 0)))))
