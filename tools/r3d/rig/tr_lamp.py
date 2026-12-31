"""Stop Light, the Train gang's shooter: a signal post with a red eye and a green one, chopping with its striped arm. Run: blender -b --python tr_lamp.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

BOX_, BOX_DK, POST, RED_GL, GREEN_GL = '#5a68ab', '#3a4478', '#f7f0e0', '#ff5a5a~wet', '#4fe0a0~wet'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 122, 0), (128, 60, 0), 'body'),
    'jaw': ((128, 114, 20), (128, 124, 50), 'top'),
    'arm_l': ((112, 150, 8), (66, 168, 20), 'body'),
    'arm_r': ((144, 146, 8), (214, 130, 16), 'body'),
    'leg_l': ((112, 214, 0), (98, 238, 8), 'body'),
    'leg_r': ((144, 214, 0), (158, 238, 8), 'body'),
}


def build():
    m = RigModel('tr_lamp')
    m.part('body')
    # The post, striped like a pole, on a ribbed iron base.
    for k in range(6):
        y = 118 + k * 14
        m.lathe(128, [(y, 15 + k * 0.7), (y + 14, 15.7 + k * 0.7)], POST if k % 2 else CAP, 10)
    m.lathe(128, [(200, 20), (204, 32), (218, 38), (224, 30)], BOX_DK, 11)
    m.lathe(128, [(112, 22), (120, 22)], BRASS, 10)
    m.part('top')
    # The lamp house: a hood, two bullseyes under visors, a chimney.
    m.box((128, 84, 0), (92, 62, 56), BOX_, 8)
    m.box((128, 50, 0), (104, 9, 66), BOX_DK, 4)
    m.lathe(128, [(30, 0), (31, 10), (35, 15), (39, 8), (47, 9)], BOX_DK, 9)
    m.box((128, 108, 22), (62, 5, 24), '#3a1420', 0)
    for s, c in ((-1, RED_GL), (1, GREEN_GL)):
        x = 128 + s * 22
        m.ball((x, 80, 28), (20.5, 20.5, 9), BRASS, 12, 4)
        m.ball((x, 80, 33), (16.5, 16.5, 12), c, 11, 5)
        m.ball((x - s * 3, 82, 44), (6.5, 8, 3.4), INK, 7, 3)
        m.ball((x - s * 3 - 3, 78, 47), 2.2, WHITE, 5, 2)
        m.box((x + s * 2, 62, 40), (43, 11, 18), INK, 0, (0, 0, -s * 22))
    fangs(m, 128, 107, 31, 60, 6, 11, 0)
    cap(m, 128, 47, 0, 24, 0.8)
    m.part('jaw')
    m.box((128, 122, 12), (72, 13, 44), BOX_, 4)
    fangs(m, 128, 117, 31, 52, 5, -9, 0)
    m.part('arm_l')
    limb(m, [(114, 150, 6, 8), (90, 164, 12, 7.4), (72, 160, 22, 7.4)], IRON)
    # A ringing hand bell in its other hand.
    fist(m, 64, 158, 26, 10, WHITE)
    m.tube([(64, 164, 28, 3.6), (64, 174, 28, 3.6)], '#8a5636', 5)
    m.lathe(64, [(172, 4), (176, 9), (190, 12), (198, 19), (200, 14)], BRASS, 9, 28)
    m.ball((64, 202, 28), (5, 5, 5), BRASS_DK, 6, 3)
    m.part('arm_r')
    # The semaphore: a long red blade, a white bar, a swallow's tail.
    m.ball((144, 146, 10), (13, 13, 12), BRASS, 9, 5)
    m.plate([(146, 134, 14), (220, 118, 14), (210, 131, 14), (222, 146, 14), (146, 158, 14)], 7, CAP, 1.5)
    m.plate([(182, 125.4, 15.5), (194, 122.8, 15.5), (194, 151.6, 15.5), (182, 153.4, 15.5)], 10, POST, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 18, 214, 0, 10), (128 + s * 26, 230, 4, 9)], BOX_DK)
        boot(m, 128 + s * 28, 234, 6, s, 0.95)
    return m


def nod(p, busy):
    k = (0.5, 1.0, 1.2)[busy]
    return dict(jaw=(12 * k * abs(bend(p, 1)), 0, 0), arm_r=(0, bend(p, 16 * k, .15), 0), arm_l=(bend(2 * p, 16 * k), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=4, stride=40, arms=10, own=nod, throw=(
        dict(body=(-14, 0, 14, 0, 0, -1), top=(-16, 0, -6), jaw=(24, 0, 0), arm_r=(0, -78, 0), arm_l=(0, 40, 0)),
        dict(body=(20, 0, -14, 0, -2, 1), top=(14, 0, 6), jaw=(4, 0, 0), arm_r=(20, 52, 0), arm_l=(30, 0, 0)))))
