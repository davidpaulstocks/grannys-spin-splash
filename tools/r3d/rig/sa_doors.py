"""Swingin' Doors, the big bruiser: the saloon's own doors, walked off their hinges; the two leaves clap like jaws over a red carpet of a tongue. Run: blender -b --python sa_doors.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

WOOD, WOOD_DK, WOOD_LT, POST = '#e08a4e~wood', '#a5552f~wood', '#ffb978~wood', '#b8623a~wood'
BONES = {
    'body': ((128, 216, 0), (128, 120, 0), None),
    'leaf_l': ((46, 120, 0), (120, 120, 0), 'body'),
    'leaf_r': ((210, 120, 0), (136, 120, 0), 'body'),
    'tongue': ((128, 170, -10), (128, 222, 40), 'body'),
    'tie': ((128, 58, 14), (128, 90, 20), 'body'),
    'arm_l': ((30, 128, 0), (12, 176, 18), 'body'),
    'arm_r': ((226, 128, 0), (244, 176, 18), 'body'),
    'leg_l': ((40, 206, 0), (38, 240, 8), 'body'),
    'leg_r': ((216, 206, 0), (218, 240, 8), 'body'),
}


def build():
    m = RigModel('sa_doors')
    m.part('body')
    for s in (-1, 1):
        x = 128 + s * 92
        m.box((x, 122, 0), (22, 176, 26), POST, 3)
        m.box((x, 32, 0), (30, 10, 34), WOOD_LT, 2)
        m.ball((x, 20, 0), (12, 12, 12), GOLD, 8, 5)
        for y in (84, 164):
            m.box((x - s * 11, y, 9), (12, 16, 12), STEEL_DK, 1)
    # The beam over the way in, and the dark behind it.
    m.box((128, 50, -2), (176, 15, 22), POST, 3)
    m.box((128, 122, -12), (164, 132, 4), '#4a1430', 0)
    m.part('tie')
    m.tube([(66, 48, 14, 5), (96, 54, 17, 7), (128, 56, 18, 7), (160, 54, 17, 7), (190, 48, 14, 5)], RED_D, 6)
    kerchief(m, 128, 56, 16, 44, 34, 0.1)
    for s, n in ((-1, 'leaf_l'), (1, 'leaf_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        # One leaf: high at the hinge, dipping to the middle; a frame, a panel, louvres.
        top = [(X(80), 66), (X(58), 70), (X(36), 82), (X(16), 88), (X(4), 88)]
        n2 = len(top)
        edge = top + [(X(4), 184), (X(80), 184)]
        if s > 0:
            edge = edge[::-1]
        m.plate([(x, y, 0) for x, y in edge], 14, WOOD, 2)
        m.tube([(x, y, 2, 7) for x, y in top], WOOD_LT, 5)
        m.box((X(42), 182, 2), (80, 11, 18), WOOD_LT, 2)
        for d in (77, 8):
            m.box((X(d), 134, 2), (10, 92, 18), WOOD_LT, 2)
        for k in range(3):
            m.box((X(42), 146 + k * 11, 7), (56, 5, 6), WOOD_DK, 0, (28, 0, 0))
        eye(m, X(38), 114, 14, 22, s, look=(0, 4), tilt=20)
        # Teeth down the meeting edge.
        for k in range(5):
            y = 100 + k * 17
            m.raw([(X(5), y - 8, 6), (X(5), y + 8, 6), (X(5), y + 8, -4), (X(5), y - 8, -4), (X(-9), y, 1)],
                  [f[::-1] if s < 0 else f for f in ((0, 1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0))], '#fff6dc')
        m.ball((X(16), 134, 15), (6, 6, 6), GOLD, 7, 4)
    m.part('tongue')
    m.tube([(128, 172, -8, 26), (128, 190, 2, 30), (128, 206, 20, 28), (128, 216, 44, 20), (128, 222, 56, 6)], '#e8506a', 9, 0.3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 100, 126, 0, 9), (128 + s * 112, 152, 10, 9), (128 + s * 114, 172, 20, 9)], WOOD_DK)
        fist(m, 128 + s * 114, 184, 24, 16, '#f3d9a8~leather')
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        boot(m, 128 + s * 91, 233, 2, s, 1.75)
    return m


def flap(p, busy):
    k = (12, 40, 20)[busy]
    a = abs(bend(p, 1))
    return dict(leaf_l=(0, 0, -k * a), leaf_r=(0, 0, k * a), tongue=(-10 + bend(2 * p, 8), 0, bend(p, 10)))


if __name__ == '__main__':
    out = clips('walk', up=5, lean=2, stride=30, arms=30, own=flap, over_the_top=0.6, throw=(
        dict(body=(-12, 0, 0), leaf_l=(0, 0, 14), leaf_r=(0, 0, -14), arm_l=(0, 60, 0), arm_r=(0, -60, 0), tongue=(-20, 0, 0)),
        dict(body=(14, 0, 0, 0, -5, 0), leaf_l=(0, 0, -72), leaf_r=(0, 0, 72), arm_l=(50, 0, 0), arm_r=(50, 0, 0), tongue=(-60, 0, 0))))
    ends(build, BONES, out)
