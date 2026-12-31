"""Prickles, the fodder: a sea urchin that is nearly all spikes, hopping on its tube feet. Run: blender -b --python se_urchin.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

SKIN, PLUM, TIP, FACE, FOOT = '#8a3fd0~wet', '#6a2bb0', '#ff8fd2', '#c99bff~wet', '#ffb3dc~wet'
BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'top': ((128, 110, -6), (128, 50, -8), 'body'),
    'tie': ((128, 72, 24), (128, 34, 28), 'top'),
    'leg_l': ((106, 186, 6), (98, 232, 10), 'body'),
    'leg_r': ((150, 186, 6), (158, 232, 10), 'body'),
    'arm_l': ((76, 142, 10), (28, 132, 24), 'body'),
    'arm_r': ((180, 142, 10), (228, 132, 24), 'body'),
}
C, R = Vector((128, 134, 0)), 60


def build():
    m = BossModel('se_urchin')
    m.part('body')
    m.egg(tuple(C), (R, R, R - 4), SKIN, 13, 8)
    face = m.egg((128, 138, 18), (45, 42, 46), FACE, 13, 7)
    eyes(m, 128, 126, 60, 20, 17, tilt=26)
    grin(m, face, 128, 156, 25, 17, 4, 1.4, 0.14)
    # Spikes on a sunflower's spiral, none over the face.
    for k in range(64):
        y = 1 - (k + 0.5) / 64 * 2
        a = k * 2.39996
        d = Vector((math.sin(a) * math.sqrt(1 - y * y), -y, math.cos(a) * math.sqrt(1 - y * y)))
        if d.z > 0.52 and abs(d.y) < 0.74 or d.y > 0.72 or d.z < -0.8:
            continue
        long = 34 + 14 * ((k * 7) % 5) / 4
        name = 'top' if d.y < -0.3 else 'arm_l' if d.x < -0.75 else 'arm_r' if d.x > 0.75 else 'body'
        m.part(name)
        spike(m, tuple(C + d * (R - 6)), tuple(C + d * (R + long)), 8.4, lambda i, j: TIP if i >= 2 else PLUM, 5)
    m.part('tie')
    lure(m, 128, 74, 26, 1.0, 1, 1.0)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{n}')
        for d, z in ((14, 12), (34, 2)):
            m.tube([(128 + s * d, 184, z, 9), (128 + s * (d + 3), 214, z + 5, 7), (128 + s * (d + 4), 230, z + 7, 8)], FOOT, 6)
            m.ball((128 + s * (d + 4), 234, z + 9), (12, 6, 13), '#ff7fc0~wet', 7, 4)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=8, lean=5, arms=10))
