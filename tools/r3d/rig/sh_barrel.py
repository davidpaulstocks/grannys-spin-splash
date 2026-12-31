"""Fizzy Keg, the bruiser: a barrel of ginger beer that has been shaken once too often. He watches from under his own lid. Run: blender -b --python sh_barrel.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

STAVE, STAVE_LT, STAVE_DK = '#a9612c', '#cf8a45', '#7c421f'
BONES = {
    'body': ((128, 210, 0), (128, 140, 0), None),
    'top': ((128, 74, -40), (128, 40, -10), 'body'),
    'leg_l': ((102, 204, 6), (96, 240, 10), 'body'),
    'leg_r': ((154, 204, 6), (160, 240, 10), 'body'),
    'arm_l': ((62, 150, 8), (24, 170, 30), 'body'),
    'arm_r': ((194, 150, 8), (232, 170, 30), 'body'),
}


def build():
    m = BossModel('sh_barrel')
    m.part('body')
    rows = [(92, 50), (98, 56), (118, 63), (146, 67), (174, 64), (196, 57), (208, 50), (208, 0)]
    on = m.lathe(128, rows, lambda i, j: (STAVE, STAVE_LT, STAVE)[j % 3] if j % 6 else STAVE_DK, 18, 0)
    f = type('F', (), {'front': lambda s, x, y, out=0.0: on.front(x, y, -out)})()
    for y, r in ((108, 60.5), (190, 60.5)):
        hoop(m, 128, y, 0, r, r, 5.6, IRON_LT, 18, 1)
        for a in (-0.5, 0.5):
            m.ball((128 + math.sin(a) * (r + 5), y, math.cos(a) * (r + 5)), (3, 3, 2.4), GOLD_, 5, 2)
    m.ball((128, 92, 0), (48, 12, 48), '#fff3c4', 14, 4)  # foam to the brim
    for x, z, r in ((94, 30, 15), (116, 40, 13), (150, 38, 16), (168, 20, 13), (84, 6, 13), (172, -4, 14)):
        m.ball((x, 90, z), (r, r * 0.8, r), '#fffbe8', 7, 4)
    eyes(m, 128, 134, 66, 24, 20, tilt=24)
    grin(m, f, 128, 174, 40, 20, 5, 1.6, 0.12)
    # A brass tap for a nose, dripping.
    m.tube([(128, 151, 62, 7), (128, 151, 78, 7), (128, 157, 82, 5)], GOLD_, 7)
    m.box((128, 143, 74), (24, 5, 6), GOLD_DK, 1)
    m.part('top')  # the lid, blown up on one side, the bandana tied over it
    m.turned((128, 70, 0), (0.12, -1, 0.3), [(-6, 0), (-6, 51), (4, 53), (9, 49), (9, 0)], lambda i, j: STAVE_DK if i in (0, 1) else (STAVE_LT if j % 2 else STAVE), 14)
    m.turned((130, 60, 4), (0.12, -1, 0.3), [(0, 47), (12, 38), (20, 20), (23, 0)], lambda i, j: RED_ if (i + j) % 5 else SPOT, 12)
    m.ball((172, 54, 20), (9, 8, 9), RED_, 6, 4)
    for dy, c in ((0, RED_DK), (16, RED_)):
        m.tube([(172, 54, 18, 5), (190, 56 + dy * .6, 16, 8), (206, 58 + dy, 12, 9)], c, 5, 0.36)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        leg(m, s, X(26), X(32), 200, 247, STAVE_DK, 10, 1.15, 6)
        m.part(f'arm_{n}')
        paw(m, (X(60), 146, 8), (X(86), 166, 20), (X(104), 176, 42), 10, STAVE_DK, '#fbfaf5')
        hoop(m, X(98), 172, 34, 11, 11, 3, IRON_LT, 8)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=16, up=3, lean=3, stride=26, arms=18, over_the_top=0.7, throw=(
        dict(body=(-16, 0, 16), arm_r=(-30, -130, 0), arm_l=(0, 40, 0), top=(-26, 0, 0)),
        dict(body=(24, 0, -18, 0, -4, 0), arm_r=(70, -10, 0), arm_l=(30, 10, 0), top=(8, 0, 0)))))
