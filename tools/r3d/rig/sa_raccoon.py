"""Bandit Raccoon, the gang's thief: grey, masked, a swag bag over one shoulder and a tail like a barber's pole. Run: blender -b --python sa_raccoon.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saloon_plan import *  # noqa: E402,F403

FUR, FUR_DK, PALE, MASK = '#8b95ad~fur', '#5a6480~fur', '#efe7da~fur', '#2f3350~fur'
SACK, SACK_DK = '#e2cf9c', '#b89a62'
BONES = {
    'body': ((128, 206, 0), (128, 140, 0), None),
    'top': ((128, 134, 4), (128, 70, 6), 'body'),
    'tie': ((128, 146, 34), (128, 190, 40), 'body'),
    'arm_l': ((92, 156, 6), (64, 184, 22), 'body'),
    'arm_r': ((164, 156, 6), (186, 120, 8), 'body'),
    'sack': ((178, 128, -22), (196, 190, -44), 'arm_r'),
    'leg_l': ((108, 206, 0), (104, 238, 10), 'body'),
    'leg_r': ((148, 206, 0), (152, 238, 10), 'body'),
    'tail': ((120, 206, -32), (64, 150, -70), 'body'),
}


def build():
    m = RigModel('sa_raccoon')
    m.part('body')
    m.ball((128, 176, 0), (45, 44, 38), FUR, 11, 7)
    m.ball((128, 184, 18), (30, 32, 25), PALE, 10, 5)
    m.part('tie')
    bandana(m, 128, 142, 8, 31, 50, True, 1.0, 8)
    m.part('top')
    m.ball((128, 92, 8), (48, 39, 38), FUR, 12, 7)
    for s in (-1, 1):  # cheeks, ears
        m.tube([(128 + s * 30, 104, 14, 21), (128 + s * 52, 114, 8, 12), (128 + s * 64, 122, 2, 2)], PALE, 6, 0.8)
        m.tube([(128 + s * 28, 68, 4, 18), (128 + s * 40, 42, 0, 11), (128 + s * 45, 30, -2, 2)], FUR_DK, 7, 0.6)
        m.tube([(128 + s * 30, 66, 13, 10), (128 + s * 40, 45, 8, 5), (128 + s * 43, 38, 6, 1.5)], '#e9a7b0', 4, 0.5)
        # The mask he was born with.
        m.ball((128 + s * 21, 90, 30), (24, 17, 17), MASK, 9, 5)
        m.ball((128 + s * 24, 70, 32), (19, 8, 10), PALE, 7, 4)
    m.ball((128, 108, 40), (17, 13, 20), PALE, 8, 5)
    m.ball((128, 101, 60), (8, 6.5, 6), INK, 7, 4)
    eyes(m, 128, 89, 44, 19, 11.5, look=(0, 2), tilt=20)
    m.tube([(118, 116, 57, 1.8), (128, 119, 60, 2), (140, 113, 56, 1.8)], INK, 4)
    fang(m, 137, 114, 57, 6, 9)
    m.part('arm_l')
    limb(m, [(94, 158, 8, 12), (76, 174, 16, 11), (66, 184, 24, 10)], FUR_DK)
    fist(m, 62, 188, 28, 11.5, MASK)
    # A stolen coin in his paw.
    m.turned((54, 184, 36), (-0.3, 0, 1), [(-3, 0), (-3, 15), (3, 15), (3, 0)], GOLD, 12) if hasattr(m, 'turned') else m.disc([(54 + math.sin(TAU * j / 12) * 16, 182 + math.cos(TAU * j / 12) * 16, 42) for j in range(12)], GOLD)
    m.part('arm_r')
    limb(m, [(162, 158, 8, 12), (184, 150, 14, 11), (180, 126, 12, 10)], FUR_DK)
    fist(m, 178, 122, 12, 12, MASK)
    m.part('sack')
    m.tube([(178, 118, 2, 6), (184, 128, -20, 7), (190, 144, -34, 16), (196, 170, -42, 34), (198, 196, -40, 33), (198, 212, -38, 14)], lambda i, j: SACK_DK if i == 0 else SACK, 8)
    m.tube([(188 + math.sin(TAU * j / 8) * 12, 139, -31 + math.cos(TAU * j / 8) * 12, 3) for j in range(8)], RED_D, 4, 1.0, True)
    m.box((214, 184, -14), (24, 24, 4), '#c98f50', 1, (0, 30, 12))
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.ball((128 + s * 23, 210, 4), (17, 18, 18), FUR, 8, 5)
        m.ball((128 + s * 25, 234, 12), (15, 9, 21), MASK, 8, 4)
    m.part('tail')
    pts = spline([(118, 206, -30, 14), (92, 212, -52, 20), (62, 196, -62, 24), (48, 162, -62, 22), (52, 134, -58, 4)], 8)
    m.tube(pts, lambda i, j: MASK if i % 2 else PALE, 8)
    return m


def shifty(p, busy):
    k = (1, 1.4, .6)[busy]
    return dict(sack=(bend(2 * p, 7 * k), 0, bend(p, 8 * k)), top=(0, 0, bend(p, 12 * (busy == 0), .1)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=12, stride=52, arms=22, tail=20, own=shifty))
