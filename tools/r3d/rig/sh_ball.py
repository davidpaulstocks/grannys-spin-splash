"""Short Fuse, the commonest hand: a cannonball in sea boots with a fuse that never quite burns down. Run: blender -b --python sh_ball.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

SHOT, SHOT_LT, SHOT_DK = '#46506e~wet', '#8794ba~wet', '#2c3350~wet'
BONES = {
    'body': ((128, 200, 0), (128, 140, 0), None),
    'tail': ((132, 66, 0), (150, 20, 0), 'body'),
    'leg_l': ((104, 194, 6), (98, 236, 10), 'body'),
    'leg_r': ((152, 194, 6), (158, 236, 10), 'body'),
    'arm_l': ((68, 150, 10), (30, 160, 30), 'body'),
    'arm_r': ((188, 150, 10), (226, 160, 30), 'body'),
}


def build():
    m = BossModel('sh_ball')
    m.part('body')
    on = m.egg((128, 136, 0), (66, 64, 62), SHOT, 18, 11)
    m.ball((100, 92, 26), (17, 10, 9), SHOT_LT, 7, 3)  # the sheen of oiled iron
    eyes(m, 128, 124, 55, 23, 19, tilt=26)
    grin(m, on, 128, 160, 34, 20, 5, 1.2, 0.12)
    bandana(m, 128, 94, 0, 55, 52, 9, 40, 1)
    m.lathe(128, [(62, 0), (62, 17), (70, 19), (80, 19)], GOLD_, 10, 0)  # the brass collar of the touch-hole
    m.part('tail')
    m.tube(spline([(128, 68, 0, 5), (130, 46, 0, 4.6), (146, 34, 4, 4.2), (156, 20, 6, 3.6)], 5), lambda i, j: ROPE_ if i % 2 else ROPE_DK, 5)
    for j in range(8):  # the spark
        a, r = TAU * j / 8, 19 if j % 2 else 12
        m.raw([(158 + math.sin(a - .4) * 5, 17 - math.cos(a - .4) * 5, 10), (158 + math.sin(a + .4) * 5, 17 - math.cos(a + .4) * 5, 10), (158 + math.sin(a) * r, 17 - math.cos(a) * r, 7), (158, 17, 2)], [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], '#ff8a3d' if j % 2 else '#ffd84a')
    m.ball((158, 17, 9), (6.4, 6.4, 6), '#fff6c8', 7, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        leg(m, s, X(24), X(29), 190, 246, SHOT_DK, 9, 1.05, 6)
        m.part(f'arm_{n}')
        paw(m, (X(58), 150, 10), (X(80), 166, 18), (X(97), 152, 32), 8, SHOT_DK, '#fbfaf5')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, tail=16, own=lambda p, b: dict(tail=(0, bend(3 * p, 9), 0)), throw=(
        dict(body=(-22, 0, 14, 0, 2, -2), arm_r=(-20, -120, 0), arm_l=(0, 60, 0), tail=(-20, 0, 0)),
        dict(body=(30, 0, -16, 0, -6, 3), arm_r=(60, -10, 0), arm_l=(30, 10, 0), tail=(40, 0, 0)))))
