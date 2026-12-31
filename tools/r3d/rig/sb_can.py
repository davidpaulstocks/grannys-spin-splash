"""Gallon Gus, the fodder: a red jerry can with a sloshing bellyful and a spout he blows down. Run: blender -b --python sb_can.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

R_, R_DK, R_LT = '#e5342f~wet', '#a81f2b~wet', '#ff6a52~wet'
BONES = {
    'body': ((128, 206, 0), (128, 110, 0), None),
    'tail': ((92, 62, 0), (62, 24, 6), 'body'),
    'top': ((166, 66, 0), (170, 30, 0), 'body'),
    'leg_l': ((104, 200, 0), (100, 232, 6), 'body'),
    'leg_r': ((152, 200, 0), (156, 232, 6), 'body'),
    'arm_l': ((70, 142, 6), (34, 164, 24), 'body'),
    'arm_r': ((186, 142, 6), (222, 164, 24), 'body'),
}


def build():
    m = BossModel('sb_can')
    m.part('body')
    out = [(68, 92), (92, 64), (188, 64), (192, 72), (192, 200), (186, 208), (72, 208), (66, 200)]
    m.plate([(x, y, 28) for x, y in out], 56, R_, 8)
    # The pressed panel of every jerry can, and its rim.
    m.tube([(x, y, 29, 3) for x, y in ((78, 98), (96, 76), (182, 76), (182, 198), (76, 198))], R_DK, 4, 1.0, True)
    m.disc([(x, y, 28.8) for x, y in ((80, 100), (98, 78), (180, 78), (180, 196), (78, 196))], R_LT)
    # The handle: three bars.
    for z in (-14, 0, 14):
        m.tube([(112, 64, z, 5), (118, 46, z, 5), (152, 46, z, 5), (154, 64, z, 5)], R_DK, 5)
    eyes(m, 129, 112, 31, 23, 19, tilt=24)
    mouth(m, 129, 154, 29, 34, 18, 5)
    # A drop on his label.
    m.ball((129, 188, 29), (7, 8, 3), '#ffc93c', 7, 3)
    m.ball((129, 180, 29), (3.6, 7, 2.6), '#ffc93c', 5, 3)
    m.part('tail')  # the spout, cap hanging off
    m.tube(spline([(88, 74, 0, 13), (76, 56, 2, 11), (64, 40, 4, 9), (46, 34, 8, 8)], 4), '#ffc93c~rubber', 8)
    m.tube([(90, 78, 0, 15), (84, 68, 0, 15)], INK, 8)
    m.tube([(44, 34, 8, 5.4), (39, 32, 9, 5.4)], INK, 6)
    m.part('top')
    lamp(m, 172, 62, 0, 1.15, 8)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        stand(m, s, 128 + s * 24, 128 + s * 28, 202, '#7d1c33', '#2f6fd0', 9.5)
        m.part(f'arm_{n}')
        arm(m, (128 + s * 60, 142, 4), (128 + s * 84, 156, 14), (128 + s * 98, 142, 30), 8, '#7d1c33')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=8, stride=54, arms=46, tail=16, throw=(
        dict(body=(-22, 0, 14, 0, 2, 1), tail=(-20, 0, -30), arm_r=(0, -60, 0), arm_l=(0, 60, 0)),
        dict(body=(40, 0, -22, 0, -4, -1), tail=(30, 0, 40), arm_r=(20, 20, 0), arm_l=(20, -20, 0)))))
