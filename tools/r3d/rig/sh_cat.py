"""Able Seacat, the sneak: the ship's own ginger tom in a striped jersey. His sword was his dinner. Run: blender -b --python sh_cat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT = '#f7963c~fur', '#c95f1f~fur', '#fff0d6~fur'
NAVY, WHITE_ = '#2f5fae', '#fbf7ea'
BONES = {
    'body': ((128, 206, 0), (128, 150, 0), None),
    'top': ((128, 134, 4), (128, 80, 10), 'body'),
    'tail': ((146, 200, -20), (206, 150, -30), 'body'),
    'tip': ((210, 150, -30), (222, 100, -30), 'tail'),
    'leg_l': ((112, 206, 2), (106, 240, 8), 'body'),
    'leg_r': ((146, 206, 2), (152, 240, 8), 'body'),
    'arm_l': ((98, 158, 6), (66, 182, 24), 'body'),
    'arm_r': ((158, 158, 6), (196, 168, 28), 'body'),
}


def build():
    m = BossModel('sh_cat')
    m.part('body')
    # The jersey: hoops of navy and cream.
    m.lathe(128, [(138, 0), (139, 24), (148, 31), (157, 34), (166, 36), (175, 37), (184, 37), (193, 36), (202, 33), (208, 0)], lambda i, j: NAVY if i % 2 else WHITE_, 10, 0, 0.86)
    m.ball((128, 208, 0), (33, 16, 28), FUR, 8, 3)
    m.part('top')
    on = m.egg((128, 94, 8), (56, 46, 44), FUR, 12, 6)
    m.ball((128, 114, 38), (27, 18, 18), FUR_LT, 8, 3)
    for s in (-1, 1):
        m.tube([(128 + s * 34, 62, 4, 18), (128 + s * 46, 38, 2, 12), (128 + s * 51, 20, 0, 1)], FUR, 5, 0.6)
        m.tube([(128 + s * 35, 62, 13, 10), (128 + s * 45, 42, 9, 7), (128 + s * 49, 28, 6, 1)], '#ffb0a0', 4, 0.5)
        m.ball((128 + s * 46, 112, 14), (14, 13, 14), FUR, 5, 3)
        for k in range(2):  # stripes on the cheeks, whiskers
            m.lie(on, [(128 + s * 54, 90 + k * 12), (128 + s * 40, 93 + k * 10)], FUR_DK, 3.4)
            m.tube([(128 + s * 22, 113 + k * 7, 50, 1.5), (128 + s * 66, 106 + k * 16, 46, 0.9)], WHITE, 3)
    eyes(m, 128, 92, 44, 23, 19, tilt=24, white='#eaffb0')
    m.ball((128, 106, 56), (7, 5, 5), '#ff7f96', 7, 3)
    f = type('F', (), {'front': lambda q, x, y, out=0.0: (x, y, 38 + 18 * math.sqrt(max(0, 1 - ((x - 128) / 40) ** 2 - ((y - 114) / 24) ** 2)) + out)})()
    grin(m, f, 128, 119, 22, 11, 2, 1.2, 0.2)
    bandana(m, 128, 62, 6, 49, 41, 9, 36, 1)
    m.part('tail')
    m.tube(spline([(140, 204, -20, 9), (176, 204, -34, 9), (204, 184, -36, 9), (212, 152, -34, 9)], 2), lambda i, j: FUR_DK if i % 2 == 0 else FUR, 6)
    m.part('tip')
    m.tube(spline([(212, 156, -34, 9), (212, 130, -32, 9), (222, 106, -28, 9), (238, 98, -24, 6), (244, 102, -22, 2)], 2), lambda i, j: FUR_LT if i > 4 else (FUR_DK if i % 2 == 0 else FUR), 6)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{n}')
        leg(m, s, X(16), X(22), 206, 247, FUR, 9, 1.0, 2)
    m.part('arm_l')
    m.tube([(100, 154, 4, 10), (80, 172, 12, 10), (70, 184, 24, 9)], NAVY, 6)
    m.ball((66, 188, 28), (13, 12, 12), FUR_LT, 6, 4)
    m.part('arm_r')
    m.tube([(156, 154, 4, 10), (180, 170, 12, 10), (196, 170, 26, 9)], NAVY, 6)
    m.ball((202, 168, 32), (13, 12, 12), FUR_LT, 6, 4)
    # The sword: a picked fishbone, its head still on.
    a, b = Vector((198, 186, 40)), Vector((232, 58, 46))
    at = lambda t: a + (b - a) * t
    side = Vector((0.967, 0.257, 0))
    m.tube([(*at(-0.05), 3.4), (*at(1), 2.8)], '#fffaf0', 5)
    for t, w in ((0.3, 11), (0.44, 15), (0.58, 15), (0.72, 13)):
        for s in (-1, 1):
            m.tube([(*at(t), 2.4), (*(at(t + 0.06) + side * s * w), 1.2)], '#fffaf0', 3)
    m.raw([tuple(at(0.8) + Vector((0, 0, 4))), tuple(at(0.8) - Vector((0, 0, 4))), tuple(at(0.86) + side * 17), tuple(at(0.86) - side * 17), tuple(at(1.12))], [(0, 2, 4), (0, 4, 3), (1, 4, 2), (1, 3, 4), (0, 3, 1), (0, 1, 2)], '#fffaf0')
    m.ball(tuple(at(0.9) + Vector((0, 0, 4))), (3.4, 3.4, 2.4), INK, 5, 3)
    m.raw([tuple(at(-0.02) + Vector((0, 0, 3))), tuple(at(-0.02) - Vector((0, 0, 3))), tuple(at(-0.12) + side * 14), tuple(at(-0.12) - side * 14)], [(0, 2, 3), (1, 3, 2), (0, 1, 2), (0, 3, 1)], '#fffaf0')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=8, stride=44, arms=20, tail=14, own=lambda p, b: dict(tip=(0, bend(p, 24, .2), 0)), throw=(
        dict(body=(-14, 0, 22, 0, 0, -1), arm_r=(-20, -90, 0), arm_l=(-10, 50, 0), leg_l=(14, 0, 0), leg_r=(-10, 0, 0), tail=(0, -20, 0)),
        dict(body=(26, 0, -24, 0, -5, 0), arm_r=(80, 0, 0), arm_l=(-30, 30, 0), leg_l=(-30, 0, 0), leg_r=(24, 0, 0), top=(-8, 0, 12)))))
