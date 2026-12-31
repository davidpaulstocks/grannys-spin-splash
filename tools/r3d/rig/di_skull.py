"""Bonehead, a sneak: an old skull that got tired of lying in the dust and hops about on its own two shins, chattering. Run: blender -b --python di_skull.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

HOLE, GLOW, MOSS, MOSS_D = '#3a2a4c', '#8ff0dc', '#7fbf6a~fur', '#57964c~fur'
BONES = {
    'body': ((128, 206, 0), (128, 150, 0), None),
    'top': ((128, 160, -30), (128, 90, -10), 'body'),
    'jaw': ((128, 166, -24), (128, 176, 60), 'body'),
    'tie': ((128, 184, 44), (128, 216, 46), 'body'),
    'arm_l': ((74, 176, 0), (36, 160, 20), 'body'),
    'arm_r': ((182, 176, 0), (220, 160, 20), 'body'),
    'leg_l': ((106, 200, -4), (102, 238, 6), 'body'),
    'leg_r': ((150, 200, -4), (154, 238, 6), 'body'),
}


def build():
    m = RigModel('di_skull')
    m.part('top')
    # A long low skull seen from the front: brow ridges, big sockets, a snout with two nostrils.
    m.ball((128, 96, -10), (62, 46, 52), BONE, 11, 7)
    m.tube([(128, 116, 24, 42), (128, 126, 52, 34), (128, 130, 70, 25)], BONE, 9, 0.72)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(34), 90, 28), (25, 24, 18), HOLE, 9, 4)
        m.tube([(X(8), 82, 44, 6), (X(30), 60, 42, 9), (X(58), 74, 22, 7), (X(62), 98, 10, 6)], BONE_L, 6)
        m.ball((X(34), 92, 43), (10, 11, 5), GLOW, 7, 3)
        m.ball((X(32), 94, 47), (4.4, 5.6, 3), INK, 6, 3)
        m.ball((X(10), 116, 80), (5.4, 8, 5), HOLE, 5, 3)
        m.tube([(X(60), 112, -4, 9), (X(54), 138, 10, 8), (X(38), 146, 30, 6)], BONE_D, 5)
        m.box((X(33), 70, 47), (42, 9, 9), INK, 0, (0, 0, -s * 22))
        # Two little brow horns.
        spike(m, (X(38), 58, 4), (X(50), 26, -8), 10, BONE_D, 6)
    fangs(m, 128, 144, 78, 62, 6, 16, 6, BONE_L)
    # Moss and a fern sprig on the crown.
    for x, y, z, r in ((140, 52, 0, 17), (158, 60, -4, 13), (122, 50, -8, 12)):
        m.ball((x, y, z), (r, r * 0.5, r), MOSS if r > 12 else MOSS_D, 6, 3)
    for k in (-1, 0, 1):
        leaf(m, (144 + k * 2, 50, 0), (148 + k * 24, 16 + abs(k) * 8, 4), 7, MOSS_D if k else MOSS, 3)
    m.part('jaw')
    U = [(76, 160, -20, 10), (84, 176, 16, 11), (104, 184, 52, 11), (128, 186, 62, 11), (152, 184, 52, 11), (172, 176, 16, 11), (180, 160, -20, 10)]
    m.tube(U, BONE, 7)
    m.ball((128, 174, 26), (34, 7, 34), MAW, 8, 3)
    for i in range(5):
        k = (i - 2) / 2
        fang(m, 128 + k * 26, 180, 64 - 12 * k * k, 11, -15, BONE_L)
    m.part('body')
    # A string of neck bones, all the body he kept.
    for k in range(3):
        m.ball((128, 190 + k * 9, -12), (20 - k * 2, 7, 18 - k * 2), BONE_D if k % 2 else BONE, 7, 3)
    m.part('tie')
    hide(m, 128, 190, 48, 30, 32, False)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        bone(m, (X(54), 178, 0), (X(84), 164, 20), 5)
        for k in (-1, 1):
            m.tube([(X(88), 162, 22, 4), (X(98 + 2 * abs(k)), 158 + k * 9, 28, 2.6)], BONE_L, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        bone(m, (128 + s * 22, 206, -2), (128 + s * 25, 230, 2), 5.4)
        foot(m, 128 + s * 26, 241, 2, s, BONE, 0.84, BONE_D)
    return m


def chatter(p, busy):
    k = (6, 13, 9)[busy]
    c = max(0.0, bend((4 if busy != 1 else 2) * p, 1)) * (1 if busy or p < 0.5 else 0)
    return dict(jaw=(k * c, 0, 0, 0, 0, -0.8 * c), top=(-0.6 * k * c, 0, 0, 0, 0, 1.6 * c))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=9, own=chatter, over_the_top=0.7, extra=lambda n: {} if n == 'rest' else dict(jaw=(22, 0, 0), top=(-8, 0, 0))))
