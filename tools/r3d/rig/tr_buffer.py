"""Bumper, the Train gang's heavy: a sprung buffer off the front of an engine, all steel plate and spring, that shoves. Run: blender -b --python tr_buffer.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

PLATE, PLATE_DK, PLATE_LT, STRIPE = '#b3bccb', '#7c879c', '#dbe2ec', '#ffd24a'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 120, 20), (128, 60, 20), 'body'),
    'jaw': ((128, 140, 40), (128, 156, 56), 'top'),
    'arm_l': ((58, 138, -10), (34, 182, 14), 'body'),
    'arm_r': ((198, 138, -10), (222, 182, 14), 'body'),
    'leg_l': ((98, 206, -8), (94, 238, 4), 'body'),
    'leg_r': ((158, 206, -8), (162, 238, 4), 'body'),
    'tie': ((128, 176, 6), (128, 214, 14), 'body'),
}


def build():
    m = RigModel('tr_buffer')
    m.part('body')
    # The red beam he is bolted to, with its warning stripes, and the spring's housing.
    m.box((128, 178, -14), (136, 58, 40), CAP, 6)
    for s in (-1, 1):
        for k in range(3):
            x = 128 + s * (34 + k * 14)
            m.plate([(x - 3, 153, 7.4), (x + 5, 153, 7.4), (x + 1, 203, 7.4), (x - 7, 203, 7.4)], 3, STRIPE, 0)
        for y in (158, 198):
            m.ball((128 + s * 18, y, 7), (4, 4, 3), PLATE_LT, 6, 3)
    m.tube([(128, 118, -36, 34), (128, 118, -4, 38)], IRON_DK, 12)
    m.box((128, 146, -20), (60, 18, 34), IRON_DK, 4)
    # The spring: a fat coil between the housing and the plate.
    coil = [(128 + math.cos(a) * 24, 118 + math.sin(a) * 24, -6 + a * 0.95, 4.6) for a in (i / 8 * 2 * math.pi for i in range(17))]
    m.tube(coil, STRIPE, 5)
    m.part('top')
    # The plate, bulging, with a rolled rim: his whole face.
    m.tube([(128, 118, -8, 12), (128, 118, 12, 12)], IRON, 7)
    m.ball((128, 112, 22), (68, 66, 17), PLATE, 16, 6)
    ring = [(128 + math.cos(a) * 64, 112 + math.sin(a) * 62, 22, 6.4) for a in (i / 14 * 2 * math.pi for i in range(14))]
    m.tube(ring, PLATE_DK, 5, 1.0, True)
    for i in range(8):
        a = i / 8 * 2 * math.pi + 0.39
        m.ball((128 + math.cos(a) * 53, 112 + math.sin(a) * 51, 32), (4, 4, 3), PLATE_LT, 5, 2)
    eyes(m, 128, 98, 38, 22, 16.5)
    m.ball((128, 134, 34), (33, 13, 8), '#3a1420', 11, 4)
    fangs(m, 128, 124, 42, 58, 6, 13, 0)
    # A dent and a plaster across it.
    m.box((166, 72, 33), (26, 9, 3), '#f3c9a0', 1.5, (0, 0, 40))
    cap(m, 128, 50, 14, 26, 0.7)
    m.part('jaw')
    m.ball((128, 146, 36), (36, 12, 12), PLATE_DK, 11, 4)
    fangs(m, 128, 141, 45, 48, 5, -11, 0)
    m.part('tie')
    # The coupling hook, swinging at his belt.
    m.tube([(128, 176, 8, 5), (128, 192, 12, 5)], IRON_LT, 6)
    m.tube(spline([(128, 192, 12, 5.4), (140, 200, 13, 6), (138, 214, 13, 6), (124, 216, 13, 5), (118, 206, 13, 3)], 7), IRON_LT, 6)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # Arms of chain, fists of iron.
        m.part(n)
        X = lambda d: 128 + s * d
        m.ball((X(70), 142, -10), (15, 15, 14), IRON_DK, 7, 4)
        for k, (d, y, z) in enumerate(((82, 156, -4), (90, 170, 4))):
            m.tube([(X(d) + math.cos(a) * 9, y + math.sin(a) * 9, z + (math.sin(a) * 4 if k else 0), 3.8) for a in (i / 6 * 2 * math.pi for i in range(6))], IRON_LT, 4, 1.0, True)
        m.box((X(95), 188, 12), (34, 30, 32), IRON, 9)
        for q in (-1, 0, 1):
            m.box((X(95) + q * 10, 190, 29), (8, 17, 8), IRON_DK, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 30, 204, -10, 14), (128 + s * 33, 226, -4, 13)], IRON_DK, 7)
        boot(m, 128 + s * 34, 234, -2, s, 1.15, '#3b3f55~leather')
    return m


def spring(p, busy):
    """The plate breathes in and out on its spring."""
    k = (1.5, 3.4, 2.2)[busy]
    return dict(top=(0, 0, 0, 0, -k * bend(2 * p, 1), 0), jaw=(8 * abs(bend(p, 1)), 0, 0), tie=(bend(p, 8), bend(p, 18, .2), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=8, stride=34, arms=24, own=spring, over_the_top=0.6, throw=(
        dict(body=(-8, 0, 10), top=(0, 0, 0, 0, 4, 0), jaw=(16, 0, 0), arm_l=(30, 40, 0), arm_r=(30, -40, 0)),
        dict(body=(14, 0, -6, 0, -4, 0), top=(4, 0, 0, 0, -20, 0), jaw=(2, 0, 0), arm_l=(-30, 20, 0), arm_r=(-30, -20, 0), tie=(40, 0, 0)))))
