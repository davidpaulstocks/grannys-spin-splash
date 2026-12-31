"""Prickly Pete, the gang's shooter: a saguaro in boots that throws from the shoulder, a flower in its hair. Run: blender -b --python sa_cactus.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

GREEN, GREEN_DK, GREEN_LT, SPINE = '#46b35c', '#2c7f4b', '#7fd66f', '#fff1c4'
BONES = {
    'body': ((128, 214, 0), (128, 130, 0), None),
    'top': ((128, 110, 0), (128, 40, 0), 'body'),
    'tie': ((128, 154, 36), (128, 200, 42), 'body'),
    'arm_l': ((88, 150, 0), (44, 120, 6), 'body'),
    'arm_r': ((168, 142, 0), (212, 100, 6), 'body'),
    'leg_l': ((110, 208, 0), (106, 238, 8), 'body'),
    'leg_r': ((146, 208, 0), (150, 238, 8), 'body'),
}


def ribbed(m, pts, n=8):
    """A trunk with ribs: every other corner stands out and catches the light."""
    rows = []
    for q, (x, y, z, r) in enumerate(pts):
        rows.append([(x + math.sin(TAU * j / (2 * n)) * r * (1.0 if j % 2 == 0 else 0.84), y, z + math.cos(TAU * j / (2 * n)) * r * (1.0 if j % 2 == 0 else 0.84) * 0.92) for j in range(2 * n)])
    a, b = pts[0], pts[-1]
    m.rings([[(a[0], a[1] - a[3] * 0.2, a[2])]] + rows + [[(b[0], b[1] + 2, b[2])]], lambda i, j: GREEN_LT if j % 2 == 0 else GREEN)


def spine(m, x, y, z, dx, dy, dz):
    m.tube([(x, y, z, 1.7), (x + dx, y + dy, z + dz, 0.5)], SPINE, 3)


def build():
    m = RigModel('sa_cactus')
    m.part('body')
    ribbed(m, [(128, 100, 0, 43), (128, 130, 0, 46), (128, 170, 0, 47), (128, 202, 0, 41), (128, 214, 0, 26)])
    for y in (128, 192):
        for k in range(-1, 2):
            a = k * TAU / 5 * 0.9 + 0.2
            r = 44
            spine(m, 128 + math.sin(a) * r, y, math.cos(a) * r * 0.92, math.sin(a) * 13, -6, math.cos(a) * 13)
    m.part('tie')
    bandana(m, 128, 152, 0, 45, 48, True, 0.94, 8)
    m.part('top')
    ribbed(m, [(128, 26, 0, 14), (128, 32, 0, 28), (128, 46, 0, 39), (128, 74, 0, 44), (128, 112, 0, 43)])
    eyes(m, 128, 74, 40, 21, 16, look=(0, 3), tilt=24)
    # A crooked mouth full of thorns.
    m.ball((128, 112, 38), (22, 10, 7), '#4a1420', 9, 4)
    fangs(m, 128, 104, 44, 36, 4, 11, -3, SPINE)
    for k in range(6):
        a = k * TAU / 6 + 0.4
        spine(m, 128 + math.sin(a) * 36, 44, math.cos(a) * 33, math.sin(a) * 13, -8, math.cos(a) * 13)
    # The flower.
    for j in range(6):
        a = TAU * j / 6
        m.ball((146 + math.sin(a) * 13, 20 - math.cos(a) * 11, 14 + math.sin(a) * 2), (9, 9, 5), '#ff6ba8', 5, 2)
    m.ball((146, 20, 18), (7.5, 7.5, 5), '#ffd34d', 6, 3)
    for s, n, el, tip in ((-1, 'arm_l', (62, 156), (54, 104)), (1, 'arm_r', (196, 146), (206, 84))):
        m.part(n)
        x0 = 128 + s * 34
        m.tube([(x0, el[1] - 2, 0, 15), (128 + s * 56, el[1], 3, 17), (el[0] + s * 8, el[1] - 12, 5, 18), (tip[0], (el[1] + tip[1]) / 2, 6, 18), (tip[0], tip[1], 6, 17), (tip[0], tip[1] - 14, 6, 9)],
               lambda i, j: GREEN_LT if j % 2 == 0 else GREEN, 8)
        for k in range(3):
            a = k * TAU / 3 + 0.5
            spine(m, tip[0] + math.sin(a) * 16, tip[1] + 8, 6 + math.cos(a) * 15, math.sin(a) * 11, -6, math.cos(a) * 11)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 18, 206, 0, 13), (128 + s * 20, 222, 2, 12)], GREEN_DK, 7)
        boot(m, 128 + s * 21, 236, 2, s, 1.3)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=5, stride=40, arms=16, throw=(
        dict(body=(-16, 0, 14, 0, 0, -1), top=(-8, 0, -8), arm_r=(-34, 10, 0), arm_l=(20, 0, 0), leg_l=(20, 0, 0), leg_r=(-14, 0, 0)),
        dict(body=(24, 0, -22, 0, -3, 2), top=(8, 0, 10), arm_r=(88, 0, 0), arm_l=(-20, 0, 0), leg_l=(-16, 0, 0), leg_r=(14, 0, 0), tie=(40, 0, 0)))))
