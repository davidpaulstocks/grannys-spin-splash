"""Jolly Dodger, a flyer: the ship's black flag, whose skull has heard every joke; its crossed bones are its arms. Run: blender -b --python sh_flag.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

CLOTH, CLOTH_DK, CLOTH_LT = '#3a3f63', '#262a48', '#565d8a'
BONE, BONE_DK = '#fff8e6', '#d8c9a8'
BONES = {
    'body': ((128, 128, 0), (128, 80, 0), None),
    'top': ((128, 126, 30), (128, 70, 30), 'body'),
    'jaw': ((128, 146, 40), (128, 170, 50), 'top'),
    'tail': ((190, 120, 0), (226, 120, 0), 'body'),
    'hem': ((222, 120, 0), (252, 120, 0), 'tail'),
    'arm_l': ((112, 150, 12), (64, 196, 20), 'body'),
    'arm_r': ((144, 150, 12), (192, 196, 20), 'body'),
}
wave = lambda x: 9 * math.sin((x - 40) / 23)
#: The cloth's top and bottom edges along its length: it streams away from the pole and splits into two tongues.
edge = lambda x: (58 + 8 * math.sin((x - 30) / 34), 196 + 7 * math.sin((x - 20) / 30))


def cloth(m, xs, colour, thick=6.0):
    rows = []
    for x in xs:
        a, b = edge(x)
        ys = [a, a + 10, (a + b) / 2, b - 10, b]
        rows.append([(x, y, wave(x)) for y in ys] + [(x, y, wave(x) - thick) for y in reversed(ys)])
    m.rings(rows, lambda i, j: (RED_ if j in (0, 3) else colour(i)) if j < 4 else CLOTH_DK)


def bone(m, a, b, r):
    m.tube([(*a, r), (*b, r)], BONE, 7)
    d = Vector(b) - Vector(a)
    n = Vector((-d.y, d.x, 0)).normalized()
    for e, k in ((Vector(a), -1), (Vector(b), 1)):
        for s in (-1, 1):
            m.ball(tuple(e + n * s * r * 1.15 + d.normalized() * k * r * 0.5), (r * 1.4, r * 1.4, r * 1.3), BONE, 7, 4)


def build():
    m = BossModel('sh_flag')
    m.part('body')
    cloth(m, [34, 56, 80, 104, 128, 152, 176, 194], lambda i: (CLOTH, CLOTH, CLOTH_LT, CLOTH)[i % 4])
    m.tube([(32, 30, 0, 6), (32, 236, 0, 6)], WOOD_, 7)  # the staff
    m.ball((32, 24, 0), (10, 10, 10), GOLD_, 8, 5)
    for y in (68, 128, 186):
        hoop(m, 32, y, 0, 8, 8, 3, ROPE_, 8)
    m.part('top')
    on = m.egg((128, 112, 20), (48, 44, 38), BONE, 15, 9)
    m.ball((128, 142, 26), (32, 20, 26), BONE, 11, 5)
    for s in (-1, 1):  # round dark sockets with a small bright eye in each: merry, not grim
        x = 128 + s * 19
        m.ball(on.front(x, 112, -5), (17, 18, 8), '#2b2440', 11, 5)
        p = on.front(x, 113, 0)
        m.ball((x - s * 2, 114, p[2] + 2), (8.4, 9.4, 4), '#ffd84a', 8, 4)
        m.ball((x - s * 3, 115, p[2] + 5.4), (4, 5, 2.4), INK, 6, 3)
        m.box((x + s * 2, 92, p[2] + 2), (42, 9, 10), INK, 0, (0, 0, -s * 24))
        m.ball((128 + s * 32, 132, 38), (7, 5, 4), '#ff9fb4', 6, 3)
    m.raw([(128, 124, 60), (121, 135, 56), (135, 135, 56), (128, 130, 48)], [(0, 1, 2), (0, 3, 1), (0, 2, 3), (1, 3, 2)], '#2b2440')
    for k in range(6):
        m.box((128 + (k - 2.5) * 9, 153, 50 - abs(k - 2.5) * 3), (8, 13, 6), WHITE, 0)
    bandana(m, 128, 80, 18, 42, 34, 9, 36, -1)
    m.part('jaw')
    m.tube([(98, 146, 28, 7), (106, 166, 42, 8), (128, 173, 48, 9), (150, 166, 42, 8), (158, 146, 28, 7)], BONE, 7)
    m.ball((128, 160, 34), (22, 7, 12), '#5c2430', 8, 3)
    for k in range(5):
        m.box((128 + (k - 2) * 9, 163, 51 - abs(k - 2) * 3), (8, 10, 5), WHITE, 0)
    m.part('tail')
    cloth(m, [190, 206, 224], lambda i: CLOTH if i else CLOTH_LT)
    m.part('hem')
    for s in (-1, 1):
        rows = []
        for x, a, b in ((221, 0.02, 1.0), (238, 0.24, 0.95), (254, 0.62, 0.9)):
            lo, hi = edge(x)
            mid, h = (lo + hi) / 2, (hi - lo) / 2
            ys = [mid + s * h * a, mid + s * h * b][::s]
            rows.append([(x, y, wave(x)) for y in ys] + [(x, y, wave(x) - 6) for y in reversed(ys)])
        m.rings(rows, lambda i, j: RED_ if i else CLOTH)
    m.part('arm_l')
    bone(m, (118, 158, 14), (58, 206, 24), 8)
    m.part('arm_r')
    bone(m, (138, 158, 14), (198, 206, 24), 8)
    return m


def flutter(p, busy):
    k = (1, 1.5, 1.7)[busy]
    return dict(tail=(0, 0, bend(2 * p, 14 * k)), hem=(0, 0, bend(2 * p, 26 * k, -.2)), jaw=(9 + bend(2 * p, 9 * k), 0, 0), top=(bend(p, 6), bend(p, 8, .2), 0), arm_l=(0, bend(p, 16 * k), 0), arm_r=(0, bend(p, 16 * k, .4), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=8, tail=0, own=flutter, over_the_top=0.7, throw=(
        dict(body=(-12, -16, 0, 0, 3, 2), jaw=(20, 0, 0), arm_l=(0, 80, 0), arm_r=(0, -110, 0), top=(-14, 0, 0)),
        dict(body=(18, 14, 0, 0, -6, 0), jaw=(30, 0, 0), arm_l=(0, -20, 0), arm_r=(0, 40, 0), top=(16, 0, 0), tail=(0, 0, -30)))))
