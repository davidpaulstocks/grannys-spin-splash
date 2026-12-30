"""Drawers, the second bruiser: a steel filing cabinet whose middle drawer is a mouth full of folders. Run: blender -b --python of_cabinet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

STEEL_, STEEL_D, STEEL_L, DARK = '#7f97b8', '#5b7094', '#a6bad4', '#2b3150'
FOLDERS = ('#ffd36a', '#7fd9a8', '#ff9dbf', '#8fc7ee', '#ffb06a')
BONES = {
    'body': ((128, 230, 0), (128, 150, 0), None),
    'top': ((128, 62, 0), (128, 62, 60), 'body'),
    'jaw': ((128, 126, 0), (128, 126, 60), 'body'),
    'low': ((128, 186, 0), (128, 186, 60), 'body'),
    'arm_l': ((70, 120, 0), (36, 160, 20), 'body'),
    'arm_r': ((186, 120, 0), (220, 160, 20), 'body'),
    'leg_l': ((98, 222, 0), (98, 240, 6), 'body'),
    'leg_r': ((158, 222, 0), (158, 240, 6), 'body'),
}


def drawer(m, y, h, face=STEEL_L):
    """One drawer: its front and the open tray behind it."""
    m.box((128, y, 44), (98, h, 9), face, 3)
    m.box((128, y + h * 0.36, 4), (88, 5, 76), STEEL_D, 0)
    for s in (-1, 1):
        m.box((128 + s * 43, y + h * 0.14, 4), (4, h * 0.6, 76), STEEL_D, 0)


def build():
    m = RigModel('of_cabinet')
    m.part('body')
    # The carcase: back, sides, top, bottom and the rails between the drawers.
    m.box((128, 126, -40), (112, 196, 8), STEEL_D, 0)
    for s in (-1, 1):
        m.box((128 + s * 54, 126, 0), (8, 200, 88), STEEL_, 2.5)
        for y in (60, 190):
            m.ball((128 + s * 58, y, 20), (3, 5, 5), METAL_LT, 5, 3)
    m.box((128, 28, 0), (122, 12, 94), STEEL_, 4)
    m.box((128, 224, 0), (122, 12, 94), STEEL_, 4)
    for y in (96, 158):
        m.box((128, y, 40), (104, 5, 8), STEEL_D, 0)
    m.box((128, 128, -30), (100, 60, 10), DARK, 0)
    # A pot plant on its head, and a tray of post.
    m.lathe(102, [(4, 14), (8, 15), (22, 11)], '#c9643f', 9, -8)
    for k in range(5):
        a = k * 1.26
        m.tube([(102, 6, -8, 4), (102 + math.cos(a) * 14, -8, -8 + math.sin(a) * 12, 4.4), (102 + math.cos(a) * 24, -4, -8 + math.sin(a) * 20, 1)], '#4f9a56', 4, 0.6)
    m.box((152, 16, 4), (44, 10, 50), PAPER, 1.5, (0, 8, 0))
    m.part('top')
    drawer(m, 63, 58)
    eyes(m, 128, 60, 48, 23, 15.5, tilt=22)
    m.box((128, 82, 51), (30, 7, 7), METAL_LT, 2)
    m.part('jaw')
    # The mouth: teeth on the drawer's lip and folders for a tongue.
    drawer(m, 127, 54, STEEL_)
    m.box((128, 126, 50), (54, 16, 3), WHITE, 1)
    m.strip((110, 126, 52), (146, 126, 52), 3, RULE, 0.6)
    fangs(m, 128, 101, 45, 92, 7, -14, 0)
    for k, c in enumerate(FOLDERS):
        z = 26 - k * 12
        m.box((128 + (k % 3 - 1) * 5, 118 - k * 1.5, z), (76, 40, 3), c, 0, (-8, 0, 0))
        m.box((104 + k * 12, 96 - k * 1.5, z - 2), (18, 9, 3), c, 0, (-8, 0, 0))
    m.part('low')
    drawer(m, 189, 56)
    m.box((128, 180, 51), (30, 7, 7), METAL_LT, 2)
    tie_y = 168
    m.part('body')
    tie(m, 128, tie_y - 10, 50, 0.95)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 56, 120, 0, 11), (128 + s * 84, 134, 10, 10), (128 + s * 92, 160, 22, 11)], STEEL_D, 7)
        m.box((128 + s * 94, 174, 26), (30, 28, 28), STEEL_L, 7)
        for k in (-1, 0, 1):
            m.box((128 + s * 94 + k * 9, 176, 41), (7, 16, 7), STEEL_, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.box((128 + s * 30, 236, 6), (36, 14, 60), DARK, 4)
    return m


def rattle(p, busy):
    k = (0.5, 1.0, 1.3)[busy]
    a, b, c = (max(0.0, bend(p, 1, o)) * k for o in (0, .33, .66))
    return dict(top=(0, 0, 0, 0, -4 * a, 0), jaw=(0, 0, 0, 0, -15 * b, 0), low=(0, 0, 0, 0, -10 * c, 0))


SHUT = dict(top=(14, 0, 6))
if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=3, stride=26, arms=30, own=rattle, over_the_top=0.6, throw=(
        dict(body=(-12, 0, 14), jaw=(0, 0, 0, 0, -22, 0), low=(0, 0, 0, 0, -4, 0), arm_l=(-30, 90, 0), arm_r=(-30, -90, 0)),
        dict(body=(20, 0, -10, 0, 0, 2), jaw=(0, 0, 0, 0, 0, 0), arm_l=(50, 10, 0), arm_r=(50, -10, 0))),
        extra=lambda n: {'fall': dict(top=(16, 0, 0, 0, -9, 0), jaw=(0, 0, 0, 0, -24, 0), low=(0, 0, 0, 0, -20, 0)), 'hit': dict(top=(20, 0, 0, 0, -6, 0), jaw=(0, 0, 0, 0, -20, 0), low=(0, 0, 0, 0, -16, 0))}.get(n, {})))
