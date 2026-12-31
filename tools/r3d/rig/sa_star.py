"""Deputy Star, a bruiser: a stolen sheriff's badge with a moustache and an opinion of itself. Run: blender -b --python sa_star.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

FACE_, EDGE, INNER, KNOB = '#ffc93c~gold', '#c9842a~gold', '#ffe28a~gold', '#fff0b0~gold'
C = (128, 118)
BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'tache': ((128, 132, 30), (128, 150, 34), 'body'),
    'tie': ((128, 160, 24), (128, 210, 30), 'body'),
    'arm_l': ((62, 150, 0), (36, 184, 14), 'body'),
    'arm_r': ((194, 150, 0), (220, 184, 14), 'body'),
    'leg_l': ((112, 196, 0), (102, 238, 8), 'body'),
    'leg_r': ((144, 196, 0), (154, 238, 8), 'body'),
}


def star(r, q, z, n=6):
    return [(C[0] + math.sin(math.pi * j / n) * (r if j % 2 == 0 else q), C[1] - math.cos(math.pi * j / n) * (r if j % 2 == 0 else q), z) for j in range(2 * n)]


def build():
    m = RigModel('sa_star')
    m.part('body')
    R, Q = 98, 60
    m.rings([[(*C, -20)], star(R - 6, Q - 4, -17), star(R, Q, -10), star(R, Q, 10), star(R - 7, Q - 5, 18), star(R - 15, Q - 11, 18), star(R - 20, Q - 14, 13), [(*C, 22)]],
            lambda i, j: EDGE if i in (0, 1, 2) else (INNER if i == 3 else (EDGE if i in (4, 5) else FACE_)))
    for j in (0, 1, 2, 4, 5):  # the lowest point has none: it would hang between his boots
        a = TAU * j / 6
        m.ball((C[0] + math.sin(a) * (R + 5), C[1] - math.cos(a) * (R + 5), 0), (13, 13, 13), KNOB, 8, 5)
    eyes(m, 128, 104, 22, 23, 18, look=(0, 3), tilt=24)
    m.ball((128, 124, 27), (10, 8, 10), '#f29b72', 8, 4)
    m.part('tache')
    for s in (-1, 1):  # a great curling moustache
        m.tube(spline([(128, 134, 30, 7), (128 + s * 20, 138, 32, 10), (128 + s * 42, 146, 28, 7.5), (128 + s * 58, 134, 26, 4), (128 + s * 54, 124, 26, 1.4)], 6), '#5a3324~fur', 7)
    m.part('tie')
    kerchief(m, 128, 156, 18, 52, 52, 0.2)
    m.part('body')
    m.tube([(80, 158, 18, 6), (104, 156, 25, 7), (152, 156, 25, 7), (176, 158, 18, 6)], RED_D, 6)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 62, 148, 0, 8), (128 + s * 82, 164, 10, 8), (128 + s * 92, 180, 18, 8)], '#8a4a2c~leather')
        m.tube([(128 + s * 88, 174, 14, 13), (128 + s * 92, 182, 18, 10)], '#f3d9a8~leather', 7)
        fist(m, 128 + s * 96, 192, 22, 15, '#f3d9a8~leather')
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 17, 186, 0, 11), (128 + s * 24, 214, 4, 11)], '#4f6fae')
        boot(m, 128 + s * 26, 235, 3, s, 1.5)
    return m


def swagger(p, busy):
    return dict(tache=(bend(2 * p, 10), bend(p, 5), 0), body=(0, bend(p, 5 * (busy == 1)), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=3, stride=38, arms=34, own=swagger))
