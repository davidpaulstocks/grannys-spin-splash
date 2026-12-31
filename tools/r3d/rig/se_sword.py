"""En Garde, the carrier: a swordfish who fences with his own nose, his sail up like a cape. He swims nose first, so his length shows as he turns
to his way. Run: blender -b --python se_sword.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sea_plan import *  # noqa: E402,F403

BACK, SIDE, BELLY, SAIL, SAIL_L, SWORD, SWORD_L = '#5b63d6~wet', '#a9b6ff~wet', '#fffaf0~wet', '#ff5068~wet', '#ff97a0~wet', '#ffc021~gold', '#ffe07a~gold'
BONES = {
    'body': ((128, 140, -10), (128, 90, -10), None),
    'top': ((128, 98, -14), (128, 40, -26), 'body'),
    'tie': ((128, 104, 30), (128, 66, 32), 'body'),
    'jaw': ((128, 152, 46), (128, 158, 72), 'body'),
    'arm_l': ((92, 154, 10), (44, 178, -4), 'body'),
    'arm_r': ((164, 154, 10), (212, 178, -4), 'body'),
    'tail': ((128, 136, -78), (128, 136, -110), 'body'),
}


def build():
    m = BossModel('se_sword')
    m.part('body')
    rows = [(-96, 7, 10), (-78, 13, 18), (-54, 24, 31), (-26, 34, 43), (4, 38, 48), (32, 37, 45), (54, 30, 35), (70, 20, 22)]
    n = 12
    # Dark back, pale sides, cream belly.
    m.rings([[(128, 136, -102)], *[[(128 + math.sin(TAU * j / n) * w, 138 - math.cos(TAU * j / n) * h, z) for j in range(n)] for z, w, h in rows], [(128, 136, 80)]],
            lambda i, j: BACK if j in (0, 1, 10, 11) else SIDE if j in (2, 9) else BELLY)
    eyes(m, 128, 122, 56, 23, 17, tilt=25)
    # The sword: a long gold blade with a fencer's guard, lifted a little.
    m.tube([(128, 134, 60, 12), (128, 126, 86, 8.4), (128, 116, 118, 5.6), (128, 102, 160, 1.8)], lambda i, j: SWORD_L if j < 3 else SWORD, 6, 0.8)
    m.turned((128, 131, 68), (0, -0.28, 1), [(0, 0), (0, 17), (5, 19), (9, 14), (9, 0)], '#e79a1f~gold', 12)
    m.part('jaw')
    m.tube(spline([(110, 150, 56, 5), (116, 158, 68, 6), (128, 161, 73, 6.5), (140, 158, 68, 6), (146, 150, 56, 5)], 6), BELLY, 6)
    m.tube([(112, 148, 60, 2.6), (128, 153, 76, 2.8), (144, 148, 60, 2.6)], '#7a2440', 4)
    m.part('top')
    web(m, *fan((128, 112, -20), -80, 58, 20, lambda t: 70 + 26 * math.sin(t * 2.4 + .5), 10, 'zy', 1.05), SAIL, SAIL_L, 4, 0.14)
    m.part('tie')
    lure(m, 128, 100, 34, 0.9, 1, 1.15)
    m.part('tail')  # a tall half-moon
    for up in (-1, 1):
        r, t = [], []
        for i in range(5):
            k = i / 4
            r.append((128, 136 + up * (4 + 60 * k), -88 - 34 * k * k))
            t.append((128, 136 + up * (2 + 62 * k), -106 - 22 * k * k))
        web(m, r, t, BACK, SIDE, 6)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{k}')
        web(m, *fan((128 + s * 32, 156, 14), s * 84, s * 142, 6, lambda t: 72 - 30 * t, 6), SAIL, SAIL_L, 5, 0.12)
    return m


def swim(p, busy):
    k = (0.7, 1.3, 1.0)[busy]
    return dict(body=(0, 0, bend(p, 4 * k)), tail=(0, 0, bend(2 * p, 30 * k)), top=(0, 0, bend(2 * p, 5 * k, .2)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=26, own=swim, tail=4, throw=(
        dict(body=(-30, 0, 0, 0, 5, 1), top=(-10, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0), jaw=(12, 0, 0)),
        dict(body=(20, 0, 0, 0, -9, -1), top=(14, 0, 0), arm_l=(0, -30, 0), arm_r=(0, 30, 0), tail=(0, 0, 30)))))
