"""Scuttle, the Desert gang's foot soldier: a jewel of a beetle with a spiked shovel for a brow, his wing cases clapping as he runs. Run: blender -b --python de_scarab.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

SHELL, SHELL_D, SHELL_L = '#1fae6e~wet', '#137a5c~wet', '#7ae89a~wet'
WING, LEG_, HEAD_ = '#ffb3dc', '#2a4a8c', '#2fbf7f~wet'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 142, 30), (128, 96, 50), 'body'),
    'wing_l': ((122, 92, -14), (70, 140, -20), 'body'),
    'wing_r': ((134, 92, -14), (186, 140, -20), 'body'),
    'tie': ((128, 166, 44), (128, 200, 48), 'body'),
    'arm_l': ((76, 168, 20), (32, 160, 40), 'body'),
    'arm_r': ((180, 168, 20), (224, 160, 40), 'body'),
    'leg_l': ((98, 200, 4), (84, 238, 12), 'body'),
    'leg_r': ((158, 200, 4), (172, 238, 12), 'body'),
}


def build():
    m = RigModel('de_scarab')
    m.part('body')
    m.ball((128, 158, -4), (56, 54, 44), LEG_, 12, 8)
    for s in (-1, 1):  # crumpled pink under-wings
        m.tube([(128 + s * 14, 98, -30, 8), (128 + s * 40, 126, -44, 22), (128 + s * 44, 176, -46, 18), (128 + s * 30, 204, -40, 4)], WING, 6, 0.3)
    for s, nm in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(nm)
        # Half a dome, ribbed: a lit ridge down each.
        rows = []
        for i in range(8):
            v = i / 7
            y = 82 + 134 * v
            r = math.sin(math.pi * min(1, 0.1 + 0.86 * v)) ** 0.7
            row = [(128 + s * 1.5, y, -8 + 44 * r * 0.2)]
            for j in range(6):
                a = j / 5 * math.pi * 0.62
                row.append((128 + s * (3 + math.sin(a + 0.12) * 68 * r), y, -10 - math.cos(a * 1.35) * 44 * r))
            row.append((128 + s * 40 * r, y, 0))
            rows.append(row if s < 0 else row[::-1])
        end = lambda y: [(128 + s * 8, y, -12)]
        m.rings([end(80)] + rows + [end(218)], lambda i, j: SHELL_L if j == (3 if s < 0 else 4) else (SHELL_D if (i % 3 == 0) else SHELL))
    m.part('tie')
    bib(m, 128, 158, 38, 40, 42, 0.42)
    m.part('top')
    m.ball((128, 116, 38), (50, 38, 38), HEAD_, 12, 8)
    m.ball((128, 148, 54), (26, 14, 20), '#a6f0a8~wet', 9, 5)
    # The shovel: a fan of blunt spikes over his brow.
    for k in range(7):
        a = (k - 3) * 0.36
        big = 1.25 if k in (0, 6) else 1 - 0.1 * (k % 2)
        x, y = 128 + math.sin(a) * 40, 112 - math.cos(a) * 30
        m.tube([(x, y, 44, 12), (128 + math.sin(a) * (40 + 24 * big), 112 - math.cos(a) * (30 + 24 * big), 54, 9), (128 + math.sin(a) * (40 + 38 * big), 112 - math.cos(a) * (30 + 38 * big), 62, 2.5)], '#2f7fd0~wet' if k % 2 else '#58b4f0~wet', 6)
    eyes(m, 128, 112, 68, 21, 17, look=(0, 2), tilt=26)
    # Two jaws like sickles.
    for s in (-1, 1):
        m.tube([(128 + s * 18, 146, 66, 6), (128 + s * 24, 160, 76, 5.4), (128 + s * 8, 170, 80, 1.6)], WHITE, 5)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        m.tube([(128 + s * 48, 168, 18, 8), (128 + s * 82, 176, 26, 7), (128 + s * 98, 142, 38, 6), (128 + s * 88, 118, 48, 3)], LEG_, 6)
        for k in range(3):
            m.tube([(128 + s * (94 - k * 2), 160 - k * 14, 34 + k * 5, 3), (128 + s * (108 - k * 3), 154 - k * 15, 36 + k * 5, 1)], SHELL_L, 3)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.tube([(128 + s * 28, 200, 2, 9), (128 + s * 44, 216, 6, 8), (128 + s * 42, 234, 8, 7)], LEG_, 6)
        foot(m, 128 + s * 42, 242, 4, s, '#3f6fb8', 1.05, 2)
        m.tube([(128 + s * 48, 186, -8, 6), (128 + s * 78, 200, -6, 6), (128 + s * 80, 232, 0, 3)], LEG_, 5)
    return m


def flutter(p, busy):
    k = (4, 24, 12)[busy]
    a = 10 / k + abs(bend(2 * p, 1))
    return dict(wing_l=(0, k * a * .7, -k * a), wing_r=(0, -k * a * .7, k * a))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=5, stride=38, arms=26, own=flutter, over_the_top=0.8, throw=(
        dict(body=(-20, 0, 0, 0, 0, 1), top=(-26, 0, 0), arm_l=(0, 70, 0), arm_r=(0, -70, 0), wing_l=(0, 20, -44), wing_r=(0, -20, 44)),
        dict(body=(26, 0, 0, 0, -6, 0), top=(22, 0, 0), arm_l=(20, -30, 0), arm_r=(20, 30, 0)))))
