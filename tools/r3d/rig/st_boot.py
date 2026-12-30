"""Golden Boot: a football boot of gold that runs off with itself, its toe a flapping mouth and its laces for arms. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

SHINE, SHINE_DK, LEAF, LACE = '#f0bd45~gold', '#c38a28~gold', '#ffe08c~gold', '#fbf6ea'
BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'toe': ((128, 150, 26), (128, 128, 84), 'body'),
    'tongue': ((128, 62, 10), (128, 18, 24), 'body'),
    'arm_l': ((92, 92, 16), (44, 120, 30), 'body'),
    'arm_r': ((164, 92, 16), (212, 120, 30), 'body'),
    'leg_l': ((106, 208, -4), (102, 244, 6), 'body'),
    'leg_r': ((150, 208, -4), (154, 244, 6), 'body'),
}


def build():
    m = BossModel('st_boot')
    m.part('body')
    # The heel and ankle, open at the top; its sole runs forward under the mouth.
    m.lathe(128, [(56, 0), (58, 32), (52, 42), (48, 46), (54, 50), (92, 49), (130, 54), (166, 60), (186, 56), (192, 0)],
            lambda i, j: '#8a5a20' if i < 2 else (LEAF if i == 3 else SHINE), 13, -8, 0.92)
    m.tube([(128, 184, -30, 50), (128, 185, 10, 54), (128, 184, 52, 50), (128, 182, 82, 34)], SHINE_DK, 10, 0.24)
    m.tube([(128, 172, 6, 47), (128, 173, 46, 45), (128, 173, 76, 30)], '#7c2440', 11, 0.16)  # the floor of its mouth
    m.tube([(128, 167, 20, 20), (128, 164, 56, 20), (128, 168, 80, 13)], '#f58a9c', 8, 0.34)
    for i in range(7):  # lower teeth: little studs of enamel round the sole
        a = math.radians(-66 + i * 22)
        x, z = 128 + math.sin(a) * 42, 44 + math.cos(a) * 38
        m.tube([(x, 176, z, 5.4), (x, 164, z, 2.4)], TOOTH, 4)
    for s in (-1, 1):  # two bright bands on the ankle's sides
        for y in (108, 128):
            m.tube([(128 + s * 44, y, 22, 3.6), (128 + s * 51, y + 4, 2, 4), (128 + s * 49, y + 8, -22, 3.6)], LEAF, 5)
    m.part('toe')
    on = m.egg((128, 140, 40), (52, 32, 54), SHINE, 12, 7)
    m.tube([(82, 152, 44, 6), (92, 156, 76, 6), (128, 158, 93, 6.4), (164, 156, 76, 6), (174, 152, 44, 6)], LEAF, 6)
    for i in range(5):
        a = math.radians(-50 + i * 25)
        x, z = 128 + math.sin(a) * 42, 46 + math.cos(a) * 42
        m.tube([(x, 156, z, 5.6), (x, 169, z, 2)], TOOTH, 4)
    cross_eyes(m, on, 128, 21, 13, tilt=22, brow='#7a4a12')
    m.part('tongue')
    m.tube([(128, 78, 28, 24), (128, 48, 36, 26), (128, 22, 40, 22)], LEAF, 9, 0.3)
    for y in (84, 68, 52):  # the laces, crossed
        for s in (-1, 1):
            m.tube([(128 - s * 26, y + 7, 40, 3.4), (128, y, 47, 3.8), (128 + s * 26, y - 7, 40, 3.4)], LACE, 4)
    for s in (-1, 1):  # and tied in a bow
        m.tube([(128, 40, 48, 3.4), (128 + s * 20, 24, 50, 3.8), (128 + s * 30, 34, 50, 3.8), (128 + s * 6, 42, 49, 3.2)], LACE, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube(spline([(128 + s * 38, 90, 20, 5), (128 + s * 62, 84, 30, 5), (128 + s * 78, 106, 34, 5), (128 + s * 92, 118, 34, 5)], 5), LACE, 4)
        m.tube([(128 + s * 92, 118, 34, 6), (128 + s * 103, 125, 35, 6.4)], SKY, 6)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 24
        m.tube([(x, 196, -2, 13), (x + s * 2, 222, 4, 12)], CREAM, 7)
        m.lathe(x + s * 2, [(218, 0), (220, 17), (234, 16), (247, 8), (248, 0)], SHINE_DK, 9, 8)
    return m


def clips():
    kin = {'tongue': (10, 5, 0, .2)}

    def chew(clip, p):  # its toe claps on every step
        k = {'idle': 6, 'walk': 17, 'run': 26, 'dizzy': 12}[clip]
        q = 2 * p if clip != 'idle' else p
        return dict(toe=(-k * max(0.0, sw(q, 1, .1)), 0, 0))
    c = walkers(kin, lean=6, stride=46, rise=5, swing=30, arms=14, roll=8, head=False, extra=chew, strike=once(18, [
        (0, {}),
        (6, dict(body=(-22, 0, 0, 0, 0, 3), toe=(-46, 0, 0), arm_l=(0, 70, 0), arm_r=(0, -70, 0), tongue=(-20, 0, 0))),
        (9, dict(body=(24, 0, 0, 0, -4, 1), toe=(4, 0, 0), arm_l=(40, 20, 0), arm_r=(40, -20, 0), tongue=(24, 0, 0))),
        (18, {}),
    ]))
    for name, k in (('hit', -40), ('defeat', -52)):
        n, keys = c[name]
        f = 2 if name == 'hit' else 3
        keys[f]['toe'] = ((k, 0, 0), (0, 0, 0))
        if name == 'defeat':
            for g, a in ((8, -20), (15, -44), (24, -34)):
                keys[g]['toe'] = ((a, 0, 0), (0, 0, 0))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
