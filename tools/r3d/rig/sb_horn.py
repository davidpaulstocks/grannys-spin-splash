"""Honky Tonk, the shooter: a boat's air horn, a chrome trumpet for a mouth on a tin of air; what he blows arrives. Run: blender -b --python sb_horn.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

CHR, CHR_DK, CHR_LT = '#c5cfdd~wet', '#7f8ca6~wet', '#f1f6fb~wet'
TIN, TIN_DK = '#2f6fd0~wet', '#1f4a99~wet'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 120, 0), (128, 60, 0), 'body'),
    'jaw': ((128, 112, 10), (128, 112, 70), 'top'),
    'leg_l': ((112, 206, 0), (106, 234, 6), 'body'),
    'leg_r': ((144, 206, 0), (150, 234, 6), 'body'),
    'arm_l': ((94, 162, 4), (60, 184, 20), 'body'),
    'arm_r': ((162, 162, 4), (196, 184, 20), 'body'),
    'tail': ((128, 52, -30), (128, 40, -60), 'top'),
}


def build():
    m = BossModel('sb_horn')
    m.part('body')
    tin = Face(m.lathe(128, [(128, 0), (129, 22), (136, 33), (142, 35), (150, 35), (178, 35), (186, 35), (206, 35), (212, 30), (213, 0)], lambda i, j: VEST_LT if i == 5 else (CHR if i in (0, 1, 7, 8) else TIN), 14))
    m.lie(tin, [(108, 158), (121, 166), (135, 158), (148, 166)], VEST, 3.4)
    m.lie(tin, [(108, 170), (121, 178), (135, 170), (148, 178)], VEST, 3.4)
    m.part('top')
    m.tube([(128, 128, 0, 15), (128, 116, 0, 15)], CHR_DK, 9)
    m.ball((128, 92, -10), (30, 28, 32), CHR, 10, 6)
    # The press button on top is a lamp; his eyes stand up like headlights either side of it.
    lamp(m, 128, 44, -14, 1.25)
    m.tube([(128, 70, -12, 9), (128, 48, -14, 9)], CHR_DK, 7)
    for s in (-1, 1):
        m.tube([(128 + s * 22, 78, -4, 9), (128 + s * 28, 52, 10, 11)], CHR_DK, 7)
    eyes(m, 128, 44, 22, 27, 23, tilt=24)
    m.part('tail')
    m.tube([(128, 92, -36, 16), (128, 92, -56, 11), (128, 92, -64, 4)], CHR_DK, 8)
    m.part('jaw')
    # The trumpet: straight at the eye, its bell a wide mouth.
    rows = [(6, 18), (24, 16), (40, 20), (54, 30), (62, 41), (66, 46), (70, 46), (69, 40), (60, 27), (42, 15), (36, 0)]
    m.rings(spun(0, 128, 114, rows, 16), lambda i, j: CHR_LT if i in (5, 6) else ('#3d1230' if i > 7 else ('#7c1c46' if i == 7 else (CHR if j % 4 else CHR_LT))))
    m.ball((128, 125, 55), (16, 11, 11), TONGUE_, 8, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        stand(m, s, 128 + s * 16, 128 + s * 22, 206, TIN_DK, VEST, 9)
        m.part(f'arm_{n}')
        arm(m, (128 + s * 33, 160, 2), (128 + s * 56, 176, 10), (128 + s * 72, 162, 28), 7.5, TIN_DK)
    return m


def toot(p, busy):
    return dict(jaw=(bend(2 * p, 4), 0, 0, 0, bend(2 * p, 1.6), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=3, stride=44, own=toot, throw=(
        dict(body=(-12, 0, 0, 0, 3, -3), top=(-16, 0, 0), jaw=(0, 0, 0, 0, 10, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0)),
        dict(body=(14, 0, 0, 0, -3, 2), top=(8, 0, 0), jaw=(0, 0, 0, 0, -7, 0), arm_l=(20, -30, 0), arm_r=(20, 30, 0), tail=(0, 0, 0, 0, -4, 0)))))
