"""Beans Billy, the Wild West gang's foot soldier: an empty bean can with its lid flipped back, hopping mad behind his bandana. Run: blender -b --python sa_can.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

TIN, TIN_DK, TIN_LT = '#a9b6c6', '#76839a', '#d3dce6'
LABEL, LABEL_DK, BEAN = '#2f9c9a', '#1f7378', '#c8663a'
BONES = {
    'body': ((128, 212, 0), (128, 130, 0), None),
    'top': ((128, 68, -44), (128, 20, -52), 'body'),
    'tie': ((128, 142, 50), (128, 190, 54), 'body'),
    'arm_l': ((74, 150, 6), (46, 178, 16), 'body'),
    'arm_r': ((182, 150, 6), (210, 178, 16), 'body'),
    'leg_l': ((108, 210, 0), (106, 238, 8), 'body'),
    'leg_r': ((148, 210, 0), (150, 238, 8), 'body'),
}


def build():
    m = RigModel('sa_can')
    m.part('body')
    rows = [(62, 46), (62, 54), (68, 56), (73, 53), (79, 55), (85, 54), (196, 54), (201, 56), (207, 53), (212, 55), (218, 54), (218, 0)]
    m.lathe(128, rows, lambda i, j: LABEL if i == 5 else (TIN_LT if i in (0, 1, 7, 9) else TIN), 16, 0, 0.94)
    # Dark inside, the last of the beans.
    m.lathe(128, [(69, 0), (69, 47)], '#3a2530', 12, 0, 0.94)
    for x, z in ((104, 18), (124, 30), (148, 20), (138, 4), (114, 2)):
        m.ball((x, 66, z), (11, 8, 8), BEAN, 6, 3)
    m.lathe(128, [(90, 54.6), (90, 55.6), (94, 55.6), (94, 54.6)], '#ffd97a', 16, 0, 0.94)
    m.lathe(128, [(188, 54.6), (188, 55.6), (192, 55.6), (192, 54.6)], '#ffd97a', 16, 0, 0.94)
    # A dent on his temple.
    m.ball((178, 104, 24), (8, 14, 12), LABEL_DK, 7, 4)
    eyes(m, 128, 116, 46, 21, 15, look=(0, 3), tilt=24)
    m.part('tie')
    kerchief(m, 128, 134, 50, 47, 58, 0.62)
    m.part('body')
    m.tube([(128 + math.sin(TAU * j / 14) * 55, 140 - 2 * math.cos(TAU * j / 14), math.cos(TAU * j / 14) * 51, 5) for j in range(14)], RED_D, 5, 1.0, True)
    for k, (dx, dy) in enumerate(((22, -10), (20, 12))):
        m.tube([(182, 140, 6, 4), (182 + dx * 0.6, 140 + dy * 0.7, 6, 7), (182 + dx, 140 + dy * 1.3, 4, 2)], RED_ if k else RED_L, 5, 0.45)
    m.part('top')
    # The lid, cut round with a tin opener and bent back: saw edge, a ring pressed in it.
    n = 22
    rim = [(128 + math.sin(TAU * j / n) * (50 if j % 2 else 45), 24 - math.cos(TAU * j / n) * (46 if j % 2 else 41), -49 - (1 - math.cos(TAU * j / n)) * -2) for j in range(n)]
    back = [(x, y, z - 5) for x, y, z in rim]
    m.raw(rim + back, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)], TIN_LT)
    m.tube([(128 + math.sin(TAU * j / 12) * 30, 24 - math.cos(TAU * j / 12) * 28, -46.5, 2.6) for j in range(12)], TIN_DK, 4, 1.0, True)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        limb(m, [(128 + s * 52, 154, 6, 6), (128 + s * 68, 168, 12, 5.4), (128 + s * 80, 178, 16, 5.4)], TIN_DK)
        fist(m, 128 + s * 86, 184, 18, 12, '#f3d9a8~leather')
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        limb(m, [(128 + s * 20, 212, 0, 6), (128 + s * 21, 222, 2, 6)], TIN_DK)
        boot(m, 128 + s * 21, 237, 2, s, 1.15)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=30, up=7, lean=4, tail=0))
