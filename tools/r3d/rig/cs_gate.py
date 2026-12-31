"""Old Gatehouse, the miniboss: the castle's own front door got up and walked. The portcullis is his teeth, the drawbridge his tongue, and he swings the
chains. Run: blender -b --python cs_gate.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 216, 0), (128, 140, 0), None),
    'top': ((128, 72, 0), (128, 30, 0), 'body'),
    'tail': ((132, 14, 0), (152, -20, 0), 'top'),
    'jaw': ((128, 204, 44), (128, 214, 110), 'body'),
    'arm_l': ((58, 128, 14), (26, 168, 34), 'body'),
    'arm_r': ((198, 128, 14), (230, 168, 34), 'body'),
    'leg_l': ((96, 212, 0), (90, 240, 8), 'body'),
    'leg_r': ((160, 212, 0), (166, 240, 8), 'body'),
}
SLATE, SLATE_DK, IRON, WOOD, WOOD_DK = '#4f77c9', '#3a56a0', '#474a68', '#b9763c~wood', '#8a5228~wood'


def build():
    m = BossModel('cs_gate')
    m.part('body')
    m.box((128, 140, 0), (118, 150, 84), lambda n: STONE_LT if n[1] > .5 else (STONE if n[2] > .4 else STONE_DK), 5)
    for x, y, w in ((84, 88, 24), (172, 96, 22), (78, 118, 16), (80, 176, 20), (176, 150, 18), (178, 196, 20), (150, 80, 18)):  # stones standing proud
        m.box((x, y, 42), (w, 11, 5), STONE_LT, 0)
    # The gate: dark behind, an arch of dressed stones.
    pts = [(128 + k * 34, 124 + 34 * abs(k) ** 2.2, 206) for k in (-1, -.75, -.4, 0, .4, .75, 1)]
    flat = type('F', (), {'front': lambda s, x, y, out=0.0: (x, y, 42 + out)})()
    m.decal(flat, pts, DARK, 1.6, 2)
    for k in range(9):
        a = math.pi * (k / 8)
        m.box((128 - math.cos(a) * 41, 158 - math.sin(a) * 41, 45), (17, 13, 9), STONE_LT if k % 2 else TRIM, 0, (0, 0, -90 + math.degrees(a)))
    for s in (-1, 1):
        m.box((128 + s * 41, 184, 45), (14, 42, 9), STONE_LT, 0)
    for k in range(5):  # the portcullis
        x = 128 + (k - 2) * 13
        top = 126 + 34 * abs((k - 2) / 2.6) ** 2.2
        m.tube([(x, top, 47, 3.6), (x, 160, 47, 3.6)], IRON, 5)
        fang(m, x, 158, 48, 13, 22, WHITE, 8)
    m.tube([(98, 148, 50, 3.4), (158, 148, 50, 3.4)], IRON, 5)
    eyes(m, 128, 98, 46, 26, 20, tilt=24)
    m.box((128, 74, 0), (134, 12, 98), STONE_LT, 3)
    for k in range(5):
        for z in (44, -44):
            m.box((128 + (k - 2) * 28, 62, z), (17, 15, 11), STONE_LT, 0)
    for s in (-1, 1):  # corner turrets hung on the wall, a witch's hat on each
        x = 128 + s * 62
        m.lathe(x, [(56, 0), (57, 17), (92, 17), (112, 5), (116, 0)], STONE, 8, 30)
        m.lathe(x, [(14, 0), (16, 2), (40, 14), (58, 24), (60, 0)], lambda i, j: SLATE if j % 2 else SLATE_DK, 8, 30)
        m.ball((x, 74, 47), (4.6, 8, 3), DARK, 6, 2)
        m.ball((x, 12, 30), 4.4, BRASS, 6, 4)
    m.part('top')  # the great roof, its point bent over like an old hat
    ring = lambda x, y, z, r, d: [(x + math.sin(TAU * (j + .5) / 8) * r, y, z + math.cos(TAU * (j + .5) / 8) * d) for j in range(8)]
    m.rings([[(128, 76, 0)], ring(128, 74, 0, 54, 42), ring(128, 66, 0, 58, 46), ring(128, 36, 0, 32, 28), ring(130, 14, 0, 15, 14), ring(142, -6, 0, 8, 8), [(158, -16, 0)]],
            lambda i, j: TRIM if i == 1 else (SLATE if (i + j) % 2 else SLATE_DK))
    m.box((128, 48, 34), (22, 22, 16), STONE, 0)
    m.ball((128, 48, 43), (7, 8, 3), '#ffd76a', 7, 3)
    m.part('tail')  # his flag, the crew's colours
    m.tube([(156, -12, 0, 2.6), (156, -46, 0, 2.6)], WOOD_DK, 5)
    m.plate([(158, -46, 2), (186, -40, 2), (178, -34, 2), (186, -26, 2), (158, -24, 2)], 4, CRIM, 0)
    m.strip((160, -35, 2.4), (178, -33, 2.4), 6, TRIM, 0.8)
    m.part('jaw')  # the drawbridge, let down toward the eye
    for k in range(5):
        x = 128 + (k - 2) * 13
        m.box((x, 211, 78), (12, 7, 72), WOOD if k % 2 else WOOD_DK, 0, (-7, 0, 0))
    for z, y in ((62, 204), (98, 208)):
        m.tube([(96, y, z, 3), (160, y, z, 3)], IRON, 5)
    tabard(m, 128, 207, 84, 30, 34, 1.0, 26, band=False)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # chains, a ball on each
        for k in range(4):
            t = k / 3
            c = (X(66 + 28 * t), 126 + 34 * t + 14 * math.sin(t * math.pi), 14 + 22 * t)
            turn = k % 2
            m.tube([(c[0] + math.cos(a) * 7 * s, c[1] + math.sin(a) * 10, c[2] + (math.cos(a) * 6 if turn else 0), 3) for a in (TAU * j / 6 for j in range(6))], STEEL if turn else STEEL_LT, 3, 1.0, True)
        c = (X(98), 178, 38)
        m.ball(c, 21, IRON, 8, 5)
        for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1)):
            spike(m, tuple(c[i] + d[i] * 18 for i in range(3)), tuple(c[i] + d[i] * 30 for i in range(3)), 7, STEEL_LT, 4)
        m.part(f'leg_{n}')
        m.lathe(X(34), [(204, 0), (205, 19), (228, 21), (238, 28), (243, 28), (244, 0)], lambda i, j: STONE_LT if i > 2 else STONE, 8, 6)
        for d in (-1, 0, 1):
            m.ball((X(34) + d * 13, 240, 33 - abs(d) * 5), (7, 6, 7), STONE_LT, 5, 2)
    return m


def chew(p, busy):
    k = (0.7, 1.2, 1.4)[busy]
    return dict(jaw=(bend(2 * p, 8 * k) - 6, 0, 0), arm_l=(bend(p, 8 * k), 0, 0), arm_r=(bend(p, 8 * k, .5), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=3, stride=24, arms=16, own=chew, over_the_top=0.5, tail=18, throw=(
        dict(body=(-14, 0, 14), arm_r=(-30, -96, 0), arm_l=(0, 30, 0), top=(-12, 0, 0), jaw=(-26, 0, 0)),
        dict(body=(20, 0, -16, 0, -3, 0), arm_r=(70, 10, 0), arm_l=(20, 0, 0), top=(12, 0, 0), jaw=(12, 0, 0)))))
