"""Tut-Tut, the big bruiser: a coffin with a temper, its painted head tipping back to bite. Run: blender -b --python de_tomb.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

CASE, CASE_D, BLUE_, BLUE_D, FACE, FACE_D = '#ffbf32~gold', '#c4822a~gold', '#2f6fd0', '#1f4a9a', '#ffd879~gold', '#e0a040~gold'
BONES = {
    'body': ((128, 222, 0), (128, 170, 0), None),
    'top': ((128, 136, -30), (128, 40, -10), 'body'),
    'tongue': ((128, 156, 0), (128, 160, 60), 'body'),
    'tie': ((128, 160, 36), (128, 200, 40), 'body'),
    'arm_l': ((62, 160, 10), (34, 190, 24), 'body'),
    'arm_r': ((194, 160, 10), (222, 190, 24), 'body'),
    'leg_l': ((106, 222, 0), (104, 242, 8), 'body'),
    'leg_r': ((150, 222, 0), (152, 242, 8), 'body'),
}


def coffin(m, rows, colour):
    """Slices of the coffin's shape: each (y, half width, z of the front, z of the back)."""
    out = []
    for y, w, f, b in rows:
        out.append([(128 + x * w, y, b + (f - b) * k) for x, k in ((-1, 0), (-1, 0.62), (-0.72, 0.9), (0, 1), (0.72, 0.9), (1, 0.62), (1, 0))])
    y0, _, f0, b0 = rows[0]
    y1, _, f1, b1 = rows[-1]
    m.rings([[(128, y0, (f0 + b0) / 2)]] + out + [[(128, y1, (f1 + b1) / 2)]], colour)


def build():
    m = RigModel('de_tomb')
    m.part('body')
    coffin(m, [(146, 60, 32, -32), (150, 64, 36, -34), (166, 62, 37, -34), (172, 61, 37, -34), (188, 56, 36, -33), (194, 54, 35, -33), (210, 48, 34, -32), (216, 46, 33, -32), (228, 46, 33, -30)],
           lambda i, j: DARK if i == 0 else (CASE_D if j == 6 else ((BLUE_ if j % 2 else CASE) if i in (2, 4) else (TURQ if i == 6 else CASE))))
    for i in range(6):
        fang(m, 128 + (i - 2.5) * 18, 152, 31 - abs(i - 2.5) * 2, 15, -16)
    m.part('tongue')
    m.tube([(128, 150, -10, 22), (128, 150, 20, 24), (128, 158, 42, 20), (128, 172, 50, 7)], TONGUE_, 9, 0.3)
    m.part('tie')
    bib(m, 128, 168, 34, 46, 40, 0.18)
    m.part('top')
    # The striped headcloth: wide at the ears, down to the bite.
    coffin(m, [(24, 26, 14, -20), (30, 40, 24, -28), (44, 54, 27, -31), (62, 62, 28, -32), (80, 68, 28, -33), (98, 72, 28, -33), (116, 72, 28, -33), (134, 70, 30, -33), (140, 64, 30, -32)],
           lambda i, j: DARK if i == 9 else (BLUE_ if i % 2 else CASE))
    m.ball((128, 86, 24), (42, 48, 24), FACE, 12, 7)
    m.box((128, 40, 26), (76, 10, 12), SUN_D, 2)
    # A little gold scorpion's sting on the brow in place of a cobra.
    m.tube([(128, 44, 34, 6), (128, 28, 36, 5.4), (128, 16, 44, 4.6), (128, 18, 54, 1.4)], CORAL, 6)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(20), 80, 43), (19, 17, 6), BLUE_D, 9, 4)
        m.tube([(X(34), 82, 40, 4), (X(46), 88, 32, 3), (X(50), 80, 30, 1)], BLUE_D, 5)
    eyes(m, 128, 78, 45, 20, 15, look=(0, 2), tilt=26)
    m.solid([(128, 82, 48), (118, 104, 46), (138, 104, 46), (128, 102, 60), (128, 106, 46)], [(0, 1, 3), (0, 3, 2), (1, 4, 3), (3, 4, 2), (0, 4, 1), (0, 2, 4)], FACE_D, 0)
    fangs(m, 128, 130, 34, 104, 6, 18, 4)
    m.tube([(98, 120, 42, 3), (114, 114, 45, 4.4), (128, 117, 46, 4.4), (142, 114, 45, 4.4), (158, 120, 42, 3)], FACE_D, 6)
    # The false beard, on a string, over the bite.
    m.tube([(128, 126, 40, 7), (128, 144, 50, 6), (128, 156, 60, 8)], lambda i, j: BLUE_ if i % 2 else CASE, 7)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        limb(m, [(128 + s * 60, 160, 8, 8), (128 + s * 80, 176, 16, 8), (128 + s * 88, 190, 26, 8)], CASE_D)
        fist(m, 128 + s * 91, 196, 32, 15, FACE)
        # The crook and the flail, held like cudgels.
        if s < 0:
            m.tube([(36, 224, 36, 4.4), (37, 166, 34, 4.4), (40, 142, 34, 4.4), (54, 134, 34, 4.2), (62, 146, 34, 3.4)], lambda i, j: BLUE_ if i % 2 else SUN, 6)
        else:
            m.tube([(220, 222, 36, 4), (218, 152, 36, 4)], SUN, 6)
            for k in range(3):
                m.tube([(218, 152, 36, 3), (228 + k * 6, 156 + k * 3, 38, 4), (230 + k * 9, 178 - k * 2, 40, 5)], (CORAL, TURQ, CORAL)[k], 5)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        limb(m, [(128 + s * 22, 222, 0, 11), (128 + s * 23, 236, 2, 10)], CASE_D, 7)
        foot(m, 128 + s * 23, 247, 0, s, FACE, 1.25, 3)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=26, up=4, lean=3, stride=30, arms=26, over_the_top=0.6, own=lambda p, b: dict(tongue=(-8 + bend(2 * p, 8), 0, bend(p, 9)))))
