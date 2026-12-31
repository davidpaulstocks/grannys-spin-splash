"""Golden Ticket, the Train gang's carrier: a first-class ticket on the run, notched at both ends, worth stopping. Run: blender -b --python tr_ticket.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

LEAF, LEAF_LT, EDGE = '#f5c23c~gold', '#ffe28a~gold', '#d08a22~gold'
BONES = {
    'body': ((128, 200, 0), (128, 146, 0), None),
    'top': ((128, 134, 0), (128, 70, 0), 'body'),
    'arm_l': ((72, 148, 4), (48, 178, 18), 'body'),
    'arm_r': ((184, 148, 4), (208, 178, 18), 'body'),
    'leg_l': ((104, 196, 0), (102, 234, 8), 'body'),
    'leg_r': ((152, 196, 0), (154, 234, 8), 'body'),
}


def card(m, y0, y1, notch, d=13, colour=LEAF):
    """Half a ticket: straight where the halves meet, nibbled along the other end."""
    m.box((128, (y0 + y1) / 2, 0), (116, abs(y1 - y0), d), colour, 3)
    for k in range(6):
        m.box((128 - 47 + k * 18.8, notch, 0), (11, 12, d - 1), colour, 2)


def build():
    m = RigModel('tr_ticket')
    m.part('body')
    card(m, 132, 196, 200)
    # The raised frame, the line it is torn along, a star each side.
    for s in (-1, 1):
        m.box((128 + s * 47, 162, 7.5), (5, 56, 4), EDGE, 1)
        m.box((128 + s * 32, 182, 7.5), (22, 5, 4), EDGE, 1)
        star_ring(m, (128 + s * 30, 158, 3), 6, 1, 12, LEAF_LT)
    m.box((128, 183, 7.5), (30, 14, 5), CAP, 3)
    for k in range(7):
        m.box((128 - 48 + k * 16, 134, 7.6), (8, 3, 3), EDGE, 0)
    # A mouth full of teeth below the fold.
    m.ball((128, 150, 6), (22, 11, 5), '#5c2430', 10, 4)
    fangs(m, 128, 141, 10, 36, 5, 9, 0)
    m.part('top')
    card(m, 72, 133, 66, 13)
    for s in (-1, 1):
        m.box((128 + s * 47, 102, 7.5), (5, 56, 4), EDGE, 1)
        m.box((128 + s * 32, 78, 7.5), (22, 5, 4), EDGE, 1)
    eyes(m, 128, 110, 11, 21, 16)
    cap(m, 128, 66, 0, 30, 0.8)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(56), 148, 4, 6), (X(70), 164, 10, 5.4), (X(78), 176, 18, 5.4)], IRON_DK)
        m.tube([(X(76), 173, 16, 9), (X(80), 179, 19, 9)], WHITE, 7)
        fist(m, X(83), 185, 22, 11, WHITE)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 24, 196, 0, 7), (128 + s * 25, 228, 4, 6)], IRON_DK)
        m.tube([(128 + s * 25, 222, 4, 8), (128 + s * 25, 229, 4, 8)], WHITE, 7)
        boot(m, 128 + s * 25, 235, 6, s, 1.0, '#d9363e~leather')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=12, stride=58, arms=48, own=lambda p, busy: dict(top=(bend(2 * p, (3, 9, 6)[busy]), 0, 0)), over_the_top=0.9))
