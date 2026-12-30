"""Pumpkin Pip: a stubby pumpkin imp that hops. Round, so it can roll and tumble; 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

ORANGE, ORANGE_DK, ORANGE_LT = '#f2891f', '#d46a14', '#ff9f3a'
LEAF, LEAF_DK = '#5aa845', '#3b7a32'
LIMB, LIMB_DK = '#6b4a8f', '#4a3170'
SCARF, PATCH = '#7b3fa0', '#ff8a2b'
GLOW = '#ffd45e'

BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'lid': ((128, 70, 0), (128, 20, 0), 'body'),
    'arm_l': ((70, 140, 0), (42, 190, 16), 'body'),
    'arm_r': ((186, 140, 0), (214, 190, 16), 'body'),
    'leg_l': ((104, 206, 0), (100, 242, 14), 'body'),
    'leg_r': ((152, 206, 0), (156, 242, 14), 'body'),
    'scarf': ((128, 160, 30), (128, 200, 40), 'body'),
}


def build():
    m = RigModel('pip')
    m.part('body')
    m.lathe(128, [(68, 34), (82, 58), (108, 72), (140, 70), (170, 56), (200, 34)], ORANGE, 14, 0, 0.9, 0.07)
    m.lathe(128, [(72, 30), (90, 52)], ORANGE_LT, 14, 0, 0.92, 0.07)
    # The carved face: cross brow, slanted eyes, a jagged grin lit from inside.
    for s in (-1, 1):
        m.box((128 + s * 24, 116, 62), (26, 11, 8), INK, 0, (0, 0, -s * 24))
        m.box((128 + s * 24, 134, 62), (20, 20, 6), GLOW, 0, (0, 0, s * 45))
        m.ball((128 + s * 24, 136, 66), (6, 7, 3), INK, 5, 3)
    zig = [(128 + (i - 4) * 9, 168 + (6 if i % 2 else -2), 63, 3.2) for i in range(9)]
    m.tube(zig, INK, 4)
    m.tube([(128 + (i - 3) * 9, 170, 62, 3) for i in range(7)], GLOW, 4, 0.5)
    m.part('lid')
    m.lathe(128, [(66, 16), (60, 10), (40, 8), (20, 4)], LEAF, 8, 0, 1.0)
    m.tube([(128, 26, 0, 5), (140, 12, 4, 4), (150, 8, 6, 2.4)], LEAF_DK, 5)
    m.ball((100, 56, 8), (22, 7, 14), LEAF, 7, 3)
    m.ball((158, 56, 8), (22, 7, 14), LEAF, 7, 3)
    m.part('scarf')
    m.tube([(128 + math.sin(a) * 52, 156 + 3 * math.cos(a), math.cos(a) * 46, 9) for a in (2 * math.pi * j / 12 for j in range(12))], SCARF, 4, 1.0, True)
    m.ball((128, 184, 50), (18, 22, 7), SCARF, 7, 4)
    m.ball((128, 190, 57), (8, 9, 3), PATCH, 5, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 56, 144, 6, 11), (128 + s * 74, 166, 12, 10), (128 + s * 86, 190, 16, 9)], LIMB, 6)
        m.ball((128 + s * 88, 196, 18), (11, 11, 11), LIMB_DK, 7, 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 24
        m.tube([(x, 206, 6, 13), (x + s * 2, 232, 12, 11)], LIMB, 6)
        m.ball((x + s * 3, 240, 24), (15, 9, 20), LIMB_DK, 7, 4)
    return m


def clips():
    def idle(p):
        return dict(body=(sw(p, 2), sw(p, 2, .25), 0, 0, 0, -1.2 + 1.2 * math.cos(p * 2 * math.pi)), lid=(sw(p, 4, .2), sw(p, 5), 0, 0, 0, -0.6 * (1 + sw(p, 1, .25))),
                    arm_l=(0, sw(p, 5, .3), 0), arm_r=(0, sw(p, 5, .8), 0), scarf=(sw(p, 4, .3), 0, 0))

    def hop(h, up):
        def f(p):
            air = max(0.0, math.sin(p * 2 * math.pi))
            land = max(0.0, -math.sin(p * 2 * math.pi))
            return dict(body=(sw(p, h * 4) , sw(p, 6 * h), sw(p, 5 * h, .25), 0, 0, up * air - land * 3), lid=(-air * 18 + land * 12, 0, 0, 0, 0, air * 1.5),
                        arm_l=(0, 20 + 60 * air - land * 20, 0), arm_r=(0, -20 - 60 * air + land * 20, 0),
                        leg_l=(-30 * air + 24 * land, 0, 0, 0, 0, 2 * air), leg_r=(-30 * air + 24 * land, 0, 0, 0, 0, 2 * air), scarf=(-air * 24, 0, 0))
        return f
    hit = once(10, [
        (0, dict(body=(0, 0, 0))),
        (2, dict(body=(-30, 0, 10, 0, 0, 4), lid=(-60, 0, 0, 0, 0, 5), arm_l=(0, 100, 0), arm_r=(0, -100, 0), leg_l=(-30, 0, 0), leg_r=(-30, 0, 0))),
        (5, dict(body=(16, 0, -6), lid=(30, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0))),
        (10, dict(body=(0, 0, 0))),
    ])

    def dizzy(p):
        return dict(body=(sw(p, 12), sw(p, 16, .25), sw(p, 10, .5), 0, 0, -1), lid=(sw(p, 24, .25), sw(p, 30), sw(p, 60, .5)),
                    arm_l=(sw(p, 20), 30 + sw(p, 20), 0), arm_r=(sw(p, 20, .5), -30 + sw(p, 20, .5), 0), leg_l=(sw(p, 16), 0, 0), leg_r=(sw(p, 16, .5), 0, 0))
    defeat = once(24, [
        (0, dict(body=(0, 0, 0))),
        (3, dict(body=(-40, 0, 20, 0, 0, 8), lid=(-70, 30, 80, 0, 0, 22), arm_l=(0, 130, 0), arm_r=(0, -130, 0), leg_l=(-50, 0, 0), leg_r=(-30, 0, 0))),
        (8, dict(body=(-20, 20, -30, 0, 0, 4), lid=(-100, -20, 200, 0, 0, 30), arm_l=(-30, 80, 0), arm_r=(-30, -90, 0), leg_l=(-20, 0, 0), leg_r=(-60, 0, 0))),
        (15, dict(body=(-25, -10, 20, 0, 0, 2), lid=(-120, 0, 330, 0, 0, 18), arm_l=(20, 110, 0), arm_r=(20, -100, 0), leg_l=(-50, 0, 0), leg_r=(-30, 0, 0))),
        (24, dict(body=(-30, 0, 0, 0, 0, 0), lid=(-130, 0, 420, 0, 0, 8), arm_l=(10, 60, 0), arm_r=(10, -60, 0), leg_l=(-40, 0, 0), leg_r=(-40, 0, 0))),
    ])
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-26, 0, 0, 0, 0, -3), lid=(-20, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0), leg_l=(-20, 0, 0), leg_r=(-20, 0, 0))),
        (10, dict(body=(34, 0, 0, 0, 0, 5), lid=(30, 0, 0), arm_l=(40, 10, 0), arm_r=(40, -10, 0), leg_l=(10, 0, 0), leg_r=(10, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(16, 2, hop(1.0, 6)), 'run': cycle(10, 2, hop(1.5, 9)), 'hit': hit,
            'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}
