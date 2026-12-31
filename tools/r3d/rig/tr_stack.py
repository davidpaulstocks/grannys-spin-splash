"""The Left Luggage, the Train's miniboss: three suitcases nobody came back for, one on another, the middle one all teeth and other people's socks.
Run: blender -b --python tr_stack.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

GREEN, BLUE, PINK, STRAP = '#58b98c', '#4d97d2', '#ee7ba4', '#7a4a2c~leather'
BONES = {
    'body': ((128, 218, 0), (128, 170, 0), None),
    'mid': ((128, 156, -40), (128, 150, 40), 'body'),
    'top': ((128, 102, -34), (128, 60, -20), 'mid'),
    'tongue': ((104, 158, 40), (100, 200, 60), 'body'),
    'tie': ((160, 158, 40), (164, 190, 58), 'body'),
    'arm_l': ((50, 172, 6), (22, 206, 26), 'body'),
    'arm_r': ((206, 172, 6), (234, 206, 26), 'body'),
    'leg_l': ((88, 218, 0), (86, 240, 8), 'body'),
    'leg_r': ((168, 218, 0), (170, 240, 8), 'body'),
}


def case(m, y, w, h, d, colour, handle=True, z=0.0):
    """One suitcase lying flat: straps, brass corners, a lock."""
    m.box((128, y, z), (w, h, d), colour, 6)
    for s in (-1, 1):
        m.box((128 + s * w * 0.3, y, z), (10, h + 3, d + 3), STRAP, 0)
        m.box((128 + s * w * 0.3, y + h * 0.05, z + d / 2 + 2.5), (15, 13, 3), BRASS, 0)
        for sy in (-1, 1):
            m.ball((128 + s * (w / 2 - 5), y + sy * (h / 2 - 5), z + d / 2 - 5), (9, 9, 9), BRASS, 5, 3)
    if handle:
        m.tube([(112, y - 2, z + d / 2 + 1, 3.6), (114, y + 8, z + d / 2 + 8, 4), (142, y + 8, z + d / 2 + 8, 4), (144, y - 2, z + d / 2 + 1, 3.6)], STRAP, 5)


def sock(m, pts, a, b):
    for i in range(len(pts) - 1):
        m.tube([pts[i], pts[i + 1]], (a, b)[i % 2], 6)


def build():
    m = RigModel('tr_stack')
    m.part('body')
    case(m, 194, 150, 50, 92, GREEN)
    # The inside of the middle case's lower lip: dark, and teeth all along.
    m.box((128, 167, 0), (134, 7, 82), '#3a1420', 0)
    fangs(m, 128, 169, 42, 126, 8, -20, 0)
    m.part('tongue')
    sock(m, [(96, 162, 32, 11), (92, 164, 50, 12), (88, 180, 58, 12), (86, 196, 58, 12.4), (98, 208, 62, 12), (112, 211, 66, 8)], '#fbf7ea', CAP)
    m.part('tie')
    # Somebody's spotted bloomers.
    m.box((162, 168, 50), (44, 16, 5), '#ffd9e6', 2)
    for s in (-1, 1):
        m.box((162 + s * 12, 184, 54), (20, 26, 5), '#ffd9e6', 2)
        m.box((162 + s * 12, 197, 55), (24, 5, 6), WHITE, 0)
        m.ball((162 + s * 12, 182, 57.4), (4, 4, 1), '#e4506e', 6, 2)
    m.part('mid')
    case(m, 128, 134, 46, 84, BLUE, False)
    m.box((128, 152, 0), (120, 5, 74), '#8c3340', 0)
    fangs(m, 128, 151, 38, 116, 7, 19, 0)
    m.box((128, 126, 44), (24, 16, 5), BRASS, 2)
    m.ball((128, 126, 47), (3.4, 4.6, 2), INK, 6, 2)
    m.part('top')
    case(m, 80, 112, 44, 72, PINK, False)
    eyes(m, 128, 78, 40, 25, 20, tilt=24)
    m.tube(spline([(104, 58, 0, 5), (108, 44, 0, 5.4), (148, 44, 0, 5.4), (152, 58, 0, 5)], 6), STRAP, 6)
    cap(m, 160, 56, 4, 30, 0.8)
    # A luggage label on a string.
    m.tube([(80, 62, 34, 1.6), (62, 72, 40, 1.6)], WHITE, 3)
    m.plate([(52, 70, 42), (70, 68, 42), (74, 92, 42), (56, 95, 42)], 3, '#fff3dc', 0)
    m.strip((60, 80, 42), (69, 79, 42), 3, CAP, 0.8)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # Straps for arms, buckled at the wrist.
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(76), 172, 6, 11), (X(96), 180, 14, 10), (X(104), 196, 26, 10)], STRAP, 7, 0.7)
        m.box((X(103), 193, 26), (28, 9, 26), BRASS, 2)
        m.ball((X(106), 210, 32), (19, 18, 18), WHITE, 8, 5)
        for q in (-1, 0, 1):
            m.tube([(X(106) + q * 10, 210, 44, 6.4), (X(106) + q * 11, 222, 48, 5.6)], WHITE, 5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 40, 216, 0, 15), (128 + s * 41, 230, 4, 14)], STRAP, 7)
        boot(m, 128 + s * 42, 235, 8, s, 1.3, '#33374c~leather')
    return m


def tower(p, busy):
    """The pile sways, each case a little behind the one below; the mouth chews."""
    k = (0.6, 1.0, 1.7)[busy]
    return dict(mid=(-7 * k * (1 + bend(2 * p, 1)), bend(p, 4 * k, -.1), bend(p, 5 * k)), top=(5 * k * (1 + bend(2 * p, 1, -.1)), bend(p, 7 * k, -.2), bend(p, -9 * k)), tongue=(bend(2 * p, 10), bend(p, 10), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=4, stride=30, arms=30, own=tower, over_the_top=0.5, throw=(
        dict(body=(-10, 0, 10), mid=(-34, 0, 0), top=(-8, 0, -8), arm_l=(-10, 80, 0), arm_r=(-20, -120, 0), tongue=(-30, 0, 0)),
        dict(body=(18, 0, -10, 0, -2, 1), mid=(2, 0, 0), top=(12, 0, 6), arm_l=(40, 10, 0), arm_r=(60, -10, 0), tongue=(50, 0, 0))),
        extra=lambda n: {'fall': dict(mid=(-24, 14, 0), top=(-22, -26, 14)), 'hit': dict(mid=(-26, 0, 0), top=(-10, 0, -10))}.get(n, {})))
