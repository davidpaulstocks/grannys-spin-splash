"""Zing, a dragon fruit and the gang's bouncer: hot pink, scales like flames, a white mouth full of black seeds. Run: blender -b --python ju_fruit.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

SKIN, SKIN_DK, SCALE_, TIP, FLESH = '#ff4f94~rubber', '#d92f74~rubber', '#ff82b4~rubber', '#c8f05a', '#fff8f2'
BONES = {
    'body': ((128, 214, 0), (128, 140, 0), None),
    'top': ((128, 84, 0), (128, 20, 0), 'body'),
    'jaw': ((128, 160, 10), (128, 176, 50), 'body'),
    'tie': ((128, 88, 20), (128, 110, 40), 'body'),
    'arm_l': ((76, 160, 10), (40, 176, 26), 'body'),
    'arm_r': ((180, 160, 10), (216, 176, 26), 'body'),
    'leg_l': ((108, 212, 0), (104, 238, 10), 'body'),
    'leg_r': ((148, 212, 0), (152, 238, 10), 'body'),
}


def flame(m, root, tip, w, up):
    """A scale: pink at the root, its point lime."""
    a, b = Vector(root), Vector(tip)
    leaf(m, a, b, w, SCALE_, up, 0.4, 0.16)
    c = a + (b - a) * 0.62
    leaf(m, c, b + (b - a) * 0.1, w * 0.62, TIP, up, 0.3, 0.3)


def build():
    m = RigModel('ju_fruit')
    m.part('body')
    m.egg((128, 154, 0), (56, 66, 50), SKIN, 13, 8)
    skin = Egg((128, 154, 0), (56, 66, 50))
    # Flames standing out all round, none over the face.
    for k in range(17):
        a = TAU * k / 17 * 5 + 0.4
        y = 112 + (k % 4) * 25
        s, c = math.sin(a), math.cos(a)
        if c > 0.25 and y < 185:
            continue
        r = math.sqrt(max(0, 1 - ((y - 154) / 66) ** 2))
        p = (128 + s * 54 * r, y, c * 48 * r)
        flame(m, p, (p[0] + s * 25, p[1] - 27, p[2] + c * 24), 26, (s, 0.3, c))
    for s in (-1, 1):
        flame(m, (128 + s * 50, 140, 12), (128 + s * 82, 112, 8), 26, (s, 0.3, 0.6))
    # The open mouth: white flesh, black seeds.
    m.ball(skin.front(128, 172, -3), (35, 21, 9), SKIN_DK, 11, 4)
    m.ball(skin.front(128, 172, -1), (31, 17, 9), FLESH, 11, 4)
    for k in range(9):
        a, q = k * 2.4, 0.3 + 0.65 * (k / 8)
        x, y = 128 + math.sin(a) * 24 * q, 172 + math.cos(a) * 11 * q
        m.ball((x, y, 58.4 - 7 * q * q), (2.1, 2.9, 1.8), INK, 4, 2)
    eyes(m, 128, 128, 44, 21, 17, look=(0, 3), tilt=24, white='#fffdf0')
    fangs(m, 128, 156, 52, 46, 4, 12, 4)
    m.part('jaw')
    m.tube([(98, 178, 32, 4), (112, 188, 40, 6), (128, 191, 43, 6.4), (144, 188, 40, 6), (158, 178, 32, 4)], SKIN, 6)
    m.part('tie')
    garland(m, 128, 98, 0, 41, 0.92, 5, 0.6, 16, 5, 3)
    m.part('top')
    m.ball((128, 88, 0), (26, 12, 24), SKIN_DK, 9, 4)
    for k in range(7):
        a = TAU * k / 7
        s, c = math.sin(a), math.cos(a)
        flame(m, (128 + s * 15, 86, c * 14), (128 + s * 40, 40 - 8 * (k % 2), c * 36), 24, (s, 0.2, c))
    flame(m, (128, 86, 0), (130, 18, 0), 24, (0, 0, 1))
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(50), 160, 12, 8), (X(74), 170, 22, 7), (X(86), 158, 32, 6.4)], SKIN_DK, 6)
        m.ball((X(90), 150, 35), (12, 12, 11), TIP, 8, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 21, 210, 2, 9), (128 + s * 25, 230, 7, 7.5)], SKIN_DK, 6)
        m.ball((128 + s * 27, 235, 16), (15, 8, 20), TIP, 8, 4)
    return m


def flicker(p, busy):
    k = (1, 1.6, 1)[busy]
    return dict(top=(bend(2 * p, 5 * k), bend(p, 10 * k), bend(p, 8 * k, .3)), jaw=(4 + bend(2 * p, 5 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6.5, lean=4, own=flicker, over_the_top=0.8))
