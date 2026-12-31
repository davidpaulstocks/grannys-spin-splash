"""Bump, a bruiser: a baby triceratops, all frill and forehead. Run: blender -b --python di_trike.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SKIN, SKIN_D, SKIN_L, BELLY, FRILL, FRILL_D = '#a86fce', '#7f4ba6', '#c79be6', '#f3dcf0', '#ffb25c', '#e0803a'
BONES = {
    'body': ((128, 210, -10), (128, 150, -10), None),
    'top': ((128, 150, 20), (128, 90, 40), 'body'),
    'tie': ((128, 178, 40), (128, 214, 46), 'body'),
    'arm_l': ((94, 192, 22), (88, 238, 28), 'body'),
    'arm_r': ((162, 192, 22), (168, 238, 28), 'body'),
    'leg_l': ((92, 192, -40), (88, 238, -36), 'body'),
    'leg_r': ((164, 192, -40), (168, 238, -36), 'body'),
    'tail': ((128, 186, -66), (128, 200, -104), 'body'),
}


def build():
    m = RigModel('di_trike')
    m.part('body')
    m.ball((128, 172, -16), (54, 42, 56), SKIN, 12, 7)
    m.ball((128, 188, 0), (42, 28, 46), BELLY, 9, 5)
    m.part('tie')
    hide(m, 128, 178, 30, 34, 38, True, 0.5)
    m.part('top')
    # The frill: a scalloped shield behind the face with a knob on every scallop.
    n = 18
    rim = lambda r, z, w: [(128 + math.sin(TAU * j / n) * r * 1.05 * (1 + w * (j % 2)), 90 - math.cos(TAU * j / n) * r * 0.92 * (1 + w * (j % 2)) - 4, z + 10 * math.cos(TAU * j / n)) for j in range(n)]
    m.rings([[(128, 88, 20)], rim(52, 18, 0), rim(72, 6, 0.06), rim(80, 0, 0.09), rim(74, -8, 0.06), [(128, 88, -6)]], lambda i, j: (FRILL, FRILL, SKIN_L, SKIN_D, SKIN_D)[i])
    for j in range(7):
        a = (j - 3) * 0.52
        m.ball((128 + math.sin(a) * 62, 86 - math.cos(a) * 54, 15 + 8 * math.cos(a)), (8, 8, 5), FRILL_D, 6, 3)
    m.ball((128, 112, 34), (46, 42, 42), SKIN, 12, 7)
    m.ball((128, 130, 62), (33, 24, 27), SKIN_L, 10, 6)
    # The parrot's beak and the three horns.
    m.tube([(128, 128, 80, 15), (128, 136, 94, 10), (128, 150, 97, 2)], FRILL, 7)
    m.tube([(108, 146, 76, 1.8), (128, 152, 84, 2), (148, 146, 76, 1.8)], INK, 4)
    m.tube([(128, 114, 80, 9), (128, 103, 92, 6), (128, 91, 98, 1)], CLAW, 6)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(24), 80, 52, 10.5), (X(32), 60, 74, 7.5), (X(34), 36, 84, 1)], CLAW, 7)
        m.ball((X(9), 124, 86), (2.4, 2.6, 2), DOT, 5, 2)
        m.ball((X(38), 126, 54), (8, 7, 7), '#f58a9c', 6, 3)
    eyes(m, 128, 104, 66, 23, 15, look=(0, 2), tilt=22)
    for s, (a, b) in ((-1, ('arm_l', 'leg_l')), (1, ('arm_r', 'leg_r'))):
        for nm, z in ((a, 24), (b, -40)):
            m.part(nm)
            m.tube([(128 + s * 34, 190, z, 18), (128 + s * 38, 224, z + 2, 15)], SKIN_D if z < 0 else SKIN, 8)
            foot(m, 128 + s * 39, 240, z - 4, s, SKIN_D, 0.92, pads=False)
    m.part('tail')
    m.tube([(128, 180, -62, 20), (128, 192, -84, 12), (130, 196, -102, 2)], SKIN, 7)
    return m


def snort(p, busy):
    return dict(top=(-8 * max(0.0, bend(2 * p, 1, .1)) * (1, .5, .4)[busy], 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=6, stride=30, arms=30, tail=20, own=snort, over_the_top=0.6, throw=(
        dict(body=(-16, 0, 0, 0, 3, 3), top=(26, 0, 0), arm_l=(-50, 0, 0), arm_r=(-30, 0, 0), tail=(-20, 0, 0)),
        dict(body=(12, 0, 0, 0, -9, 0), top=(-30, 0, 0), arm_l=(24, 0, 0), arm_r=(24, 0, 0), leg_l=(30, 0, 0), leg_r=(30, 0, 0), tie=(20, 0, 0)))))
