"""Lost Key, the Bunch's carrier: the golden car key everybody is looking for, running for it with his fob flying behind. Run: blender -b --python ca_key.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

G, G_DK, G_LT, FOB, FOB_LT = '#ffc93c~gold', '#d1952c~gold', '#ffe690~gold', '#ff8a5c~leather', '#ffb48a~leather'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 146, 0), (128, 60, 0), 'body'),
    'tail': ((128, 58, 0), (150, 24, -10), 'top'),
    'fob': ((196, 42, -8), (214, 100, -10), 'tail'),
    'arm_l': ((104, 162, 2), (72, 186, 14), 'body'),
    'arm_r': ((152, 162, 2), (184, 186, 14), 'body'),
    'tie': ((128, 150, 14), (128, 184, 18), 'body'),
    **feet(15, 208),
}


def build():
    m = RigModel('ca_key')
    m.part('body')
    # The blade: a grooved bar with its cuts down one side.
    m.box((124, 180, 0), (30, 76, 14), G, 2.5)
    for y, w in ((158, 18), (174, 11), (190, 20), (205, 12)):
        m.solid([(138, y - 8, 6), (138, y + 8, 6), (138 + w, y + 4, 5), (138 + w, y - 4, 5), (138, y - 8, -6), (138, y + 8, -6), (138 + w, y + 4, -5), (138 + w, y - 4, -5)],
                [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], G_DK, 1)
    m.strip((120, 150, 7.4), (120, 212, 7.4), 6, G_DK, 0.8)
    m.box((128, 146, 0), (54, 14, 22), G_DK, 4)
    m.part('top')
    # The bow of the key: a fat rounded head with the hole for the ring.
    side = [(90, 134), (78, 118), (74, 92), (80, 68), (96, 54), (160, 54), (176, 68), (182, 92), (178, 118), (166, 134)]
    m.plate([(x, y, 15) for x, y in side], 30, G, 6)
    inner = [(98, 126), (88, 112), (86, 92), (91, 76), (102, 66), (154, 66), (165, 76), (170, 92), (168, 112), (158, 126)]
    m.plate([(x, y, 17.4) for x, y in inner], 4, G_LT, 1.5)
    m.ball((128, 62, 16), (13, 6, 5), INK, 8, 3)
    eyes(m, 128, 94, 19, 21, 16, tilt=24)
    maw(m, 128, 121, 16, 17, 8, 4, True, False)
    m.part('tail')
    ring = [(128 + 36 * (1 - math.cos(a)) * 1.0, 60 - 24 * math.sin(a) - 9 * (1 - math.cos(a)), 6 * math.cos(a), 4) for a in (2 * math.pi * j / 14 for j in range(14))]
    m.tube(ring, CHROME, 5, 1.0, True)
    m.part('fob')
    m.tube([(198, 40, -8, 3), (202, 54, -8, 3)], CHROME, 5)
    tag = [(192, 56), (214, 52), (230, 66), (236, 96), (226, 110), (206, 112), (194, 100), (188, 72)]
    m.plate([(x, y, -4) for x, y in tag], 11, FOB, 3)
    m.plate([(212 + (x - 212) * .68, 83 + (y - 83) * .68, -2.6) for x, y in tag], 2, FOB_LT, 0)
    m.ball((210, 64, -3), (5, 5, 3), INK, 6, 3)
    m.part('tie')
    bow(m, 128, 152, 14, 0.72)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 18, 162, 0, 6), (128 + s * 42, 172, 8, 5.6), (128 + s * 54, 186, 14, 5.6)], '#7c4c9e')
        mitt(m, 128 + s * 57, 191, 16, 11, WHITE, s)
    legs(m, 15, 208, 0, '#7c4c9e', '#e0503f~leather', 7.5, 1.0)
    return m


def jingle(p, busy):
    k = (1, 2, 1.6)[busy]
    return dict(tail=(bend(2 * p, 7 * k), bend(p, 10 * k), 0), fob=(bend(2 * p, 12 * k, .1), bend(p, 22 * k, .15), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=14, stride=60, arms=54, tail=8, own=jingle, throw=(
        dict(body=(-10, 0, 40, 0, 0, -1), arm_r=(-30, -120, 0)),
        dict(body=(22, 0, -40, 0, -3, 2), arm_r=(60, -20, 0), fob=(60, 40, 0)))))
