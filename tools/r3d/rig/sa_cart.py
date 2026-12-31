"""Nugget, the gang's carrier: a runaway mine cart heaped with stolen gold. Run: blender -b --python sa_cart.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

IRON, IRON_DK, IRON_LT = '#4f7f9c', '#2f526e', '#86b4c8'
NUG, NUG_LT, RUST = '#ffc52e~gold', '#ffe07a~gold', '#c0633c'
BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'top': ((128, 108, 0), (128, 60, 0), 'body'),
    'pick': ((184, 100, -20), (206, 40, -20), 'body'),
    'tie': ((128, 172, 62), (128, 210, 66), 'body'),
    'wheel_f': ((128, 216, 36), (128, 200, 36), 'body'),
    'wheel_b': ((128, 216, -36), (128, 200, -36), 'body'),
    'arm_l': ((52, 140, 20), (24, 170, 34), 'body'),
    'arm_r': ((204, 140, 20), (232, 170, 34), 'body'),
}


def build():
    m = RigModel('sa_cart')
    m.part('body')
    # The tub: wider at the lip than the foot, a real hollow.
    def ring(w, d, y):
        return [(128 - w, y, d), (128 + w, y, d), (128 + w, y, -d), (128 - w, y, -d)]
    v = ring(78, 62, 104) + ring(52, 46, 198) + ring(70, 54, 104) + ring(64, 50, 120)
    f, c = [], []
    for j in range(4):
        k = (j + 1) % 4
        f += [(j, 4 + j, 4 + k, k), (j, k, 8 + k, 8 + j), (8 + j, 8 + k, 12 + k, 12 + j)]
        c += [IRON, IRON_LT, INK]
    f += [(4, 7, 6, 5), (12, 13, 14, 15)]
    c += [IRON_DK, '#3a2530']
    m._add(v, f, c)
    for y, w, d in ((106, 80, 64), (194, 55, 49)):  # iron straps
        for s in (-1, 1):
            m.box((128, y, s * d), (w * 2, 11, 6), IRON_DK, 1.5)
            m.box((128 + s * w, y, 0), (6, 11, d * 2), IRON_DK, 1.5)
    for s in (-1, 1):
        for y, x in ((106, 70), (106, 24), (194, 44)):
            m.ball((128 + s * x, y, 68 if y < 150 else 53), (4, 4, 2.6), IRON_LT, 5, 2)
        m.strip((128 + s * 66, 114, 59.5), (128 + s * 48, 188, 50.5), 9, IRON_DK, 5)
    m.disc([(174 + math.cos(-TAU * j / 9) * 9 * (1 + .25 * math.sin(j * 2)), 176 + math.sin(-TAU * j / 9) * 7, 53.6 - (176 - 176) * .1 + math.sin(TAU * j / 9) * 1) for j in range(9)][::-1], RUST)
    eyes(m, 128, 134, 60, 24, 19, look=(0, 3), tilt=22)
    # A frown with teeth.
    m.tube([(100, 174, 55, 2.5), (114, 166, 57, 3.5), (128, 164, 58, 3.5), (142, 166, 57, 3.5), (156, 174, 55, 2.5)], INK, 5)
    fangs(m, 128, 165, 58, 44, 4, 11, -7)
    m.box((128, 206, 0), (40, 10, 86), IRON_DK, 2)
    m.part('tie')
    kerchief(m, 128, 180, 56, 40, 42, 0.3)
    m.part('top')
    # The loot.
    for x, y, z, r in ((94, 98, 26, 24), (130, 92, 34, 27), (164, 98, 24, 23), (108, 88, -14, 26), (150, 86, -12, 27), (124, 68, 6, 24), (148, 70, 20, 16), (100, 74, 10, 15)):
        m.ball((x, y, z), (r, r * 0.86, r * 0.94), NUG if int(x) % 3 else NUG_LT, 6, 4)
    for x, y, z in ((116, 56, 22), (160, 78, 40), (88, 82, 40)):
        s = 8
        m.solid([(x, y - s, z), (x, y + s, z), (x - s * .4, y, z), (x + s * .4, y, z), (x, y, z + s * .4), (x, y, z - s * .4)], [(0, 2, 4), (0, 4, 3), (0, 3, 5), (0, 5, 2), (1, 4, 2), (1, 3, 4), (1, 5, 3), (1, 2, 5)], '#fff8dd', 0)
    m.part('pick')
    m.tube([(180, 112, -22, 5), (206, 36, -22, 5)], '#a8683a~wood', 6)
    m.tube([(164, 40, -22, 2), (188, 32, -22, 6.5), (206, 36, -22, 8), (224, 45, -22, 6.5), (240, 66, -22, 2)], IRON_LT, 5)
    for nm, z in (('wheel_f', 36), ('wheel_b', -36)):
        m.part(nm)
        m.side_lathe(216, [(66, 0), (66, 4), (190, 4), (190, 0)], IRON_DK, 6, z)
        for s in (-1, 1):
            x = 128 + s * 54
            m.side_lathe(216, [(x - 6, 14), (x - 6, 26), (x + 6, 26), (x + 6, 14)][::1], IRON_LT, 12, z)
            for k in range(3):
                a = math.pi * k / 3
                m.tube([(x + s * 1, 216 + math.cos(a) * 20, z + math.sin(a) * 20, 3.6), (x + s * 1, 216 - math.cos(a) * 20, z - math.sin(a) * 20, 3.6)], IRON, 4)
            m.ball((x + s * 6, 216, z), (5, 7, 7), '#ffd97a', 5, 2)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        limb(m, [(128 + s * 72, 138, 18, 8), (128 + s * 92, 156, 26, 7), (128 + s * 102, 168, 34, 7)], IRON_DK)
        fist(m, 128 + s * 106, 176, 38, 14, '#f3d9a8~leather')
    return m


def trundle(p, busy):
    t = (0, 360, 0)[busy] * p
    return dict(wheel_f=(t, 0, 0), wheel_b=(t, 0, 0), top=(0, 0, 0, 0, 0, abs(bend(2 * p, 1.4 * (1 + busy % 2)))), pick=(0, bend(2 * p, 4), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=6, lean=3, own=trundle, over_the_top=0.6))
