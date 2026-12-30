"""Referee Red-Card, the Football Stadium's villain: a barrel of a man with a waxed moustache, a whistle in his grin and
a red card for everybody (docs/WORLD_STADIUM_2026-12-30.md). He kicks his missiles.
Drawn over his painting (public/sprites/visitors/referee_idle.webp). Run: blender -b --python referee_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

BLACK, BLACK_LT, WHITE_ST = '#3b3a4a', '#575670', '#f6efdf'
SKIN, SKIN_DK, SKIN_HOT, HAIR = '#fbc49d', '#e39c78', '#f28d74', '#4f3026'
CARD, CARD_LT, TIN, TIN_DK, CORD = '#e8413c', '#ff7a6b', '#c9d2e0~gold', '#8b96ac~gold', '#efe6d2'
BOOT_B, SOLE = '#2d2b36~leather', '#f1ead9'
#: How far the beaten face waits inside the skull, px.
BACK = 24
PALM, HIP = (62, 60, 22), (184, 147, 24)
BONES = {
    'hips': ((128, 174, 0), (128, 162, 0), None),
    'chest': ((128, 166, 0), (128, 110, 0), 'hips'),
    'head': ((128, 82, 8), (128, 44, 8), 'chest'),
    'hat': ((128, 42, 6), (128, 10, 6), 'head'),
    'ok': ((128, 60, 20), (128, 48, 20), 'head'),
    'jaw': ((128, 74, 8), (128, 90, 24), 'head'),
    'daze': ((128, 60, 0), (128, 48, 0), 'head'),
    'stache_l': ((126, 66, 34), (96, 62, 30), 'head'),
    'stache_r': ((130, 66, 34), (160, 62, 30), 'head'),
    'whistle': ((142, 74, 38), (152, 78, 54), 'head'),
    'arm_l': ((88, 92, 0), (54, 116, 6), 'chest'),
    'fore_l': ((54, 116, 6), (60, 74, 20), 'arm_l'),
    'card': (PALM, (PALM[0] + 6, PALM[1] - 14, PALM[2]), 'fore_l'),
    'arm_r': ((168, 92, 0), (208, 118, 4), 'chest'),
    'fore_r': ((208, 118, 4), (190, 142, 22), 'arm_r'),
    'thigh_l': ((108, 176, 0), (101, 204, 3), 'hips'),
    'shin_l': ((101, 204, 3), (96, 230, 0), 'thigh_l'),
    'thigh_r': ((148, 176, 0), (155, 204, 3), 'hips'),
    'shin_r': ((155, 204, 3), (160, 230, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(128, [(156, 38), (164, 45), (176, 43), (186, 28), (188, 0)], BLACK, 11, 0, 0.76)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 21), (hip[0] + s * 3, 184, 1, 22), (hip[0] + s * 4, 193, 2, 22.5)], BLACK, 8)
        m.tube([(hip[0] + s * 4, 190, 2, 13), (*knee, 12.5)], SKIN, 8)
        m.ball((knee[0], knee[1] + 1, knee[2] + 8), (8, 7.5, 6.5), SKIN_HOT, 6, 3)
        m.part(f'shin_{n}')
        m.tube([(*knee, 12), (knee[0], 209, 3, 13)], SKIN, 8)
        m.tube([(knee[0], 212, 3, 14.6), (knee[0] + s * 1, 217, 3, 15)], WHITE_ST, 8)
        m.tube([(knee[0] + s * 1, 216, 3, 14.2), (*foot, 12)], BLACK_LT, 8)
        x, y, z = foot
        # A studded boot with three pale stripes.
        m.ball((x + s * 3, y + 5, z + 11), (14.5, 9.5, 25), BOOT_B, 9, 4)
        m.box((x + s * 3, y + 14.5, z + 11), (25, 5, 45), SOLE, 2)
        for k in range(3):
            m.box((x + s * 15.5, y + 6, z + 2 + k * 8), (4, 11, 3.6), WHITE_ST, 0, (14, 0, 0))
        for k in range(2):
            m.tube([(x + s * 3 - 7, y + 1 + k * 3, z + 13 + k * 7, 1.6), (x + s * 3, y - 2.6 + k * 3, z + 14 + k * 7, 1.8), (x + s * 3 + 7, y + 1 + k * 3, z + 13 + k * 7, 1.6)], WHITE_ST, 4)


def shirt(m):
    m.part('chest')
    stripe = lambda i, j: BLACK if j % 2 else WHITE_ST
    body = Face(m.lathe(128, [(80, 16), (84, 32), (92, 42), (106, 43), (124, 48), (142, 51), (156, 48), (166, 41)], stripe, 18, 0, 0.8))
    m.tube([(128, 90, 0, 21), (128, 78, 6, 21)], SKIN_DK, 9)
    for s in (-1, 1):  # the black collar's two points, and his whistle's cord
        X = lambda d: 128 + s * d
        m.plate([(X(3), 88, 31), (X(17), 81, 24), (X(28), 86, 20), (X(21), 105, 31)][::s], 5, BLACK, 0)
    cord = [(X_, y, body.front(X_, y, 2)[2]) for X_, y in ((104, 92), (108, 106), (118, 117), (130, 119), (141, 110))]
    m.tube([(*p, 1.6) for p in cord] + [(145, 96, 47, 1.6), (148, 86, 50, 1.6)], CORD, 4)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.ball(tuple(a), (18, 17, 18), WHITE_ST, 8, 4)
        d = (b - a).normalized()
        m.tube([(*(a + d * t), r) for t, r in ((0, 16.5), (10, 17.5), (19, 18.5), (29, 19))], lambda i, j: (BLACK, WHITE_ST, BLACK)[i % 3], 8)
        m.tube([(*(a + d * 26), 13), (*b, 13)], SKIN, 8)
        m.part(f'fore_{n}')
        e = (c - b).normalized()
        L = (c - b).length
        m.ball(tuple(b), (13, 13, 13), SKIN, 7, 4)
        m.tube([(*b, 12.5), (*(b + e * L * 0.45), 14), (*(b + e * L * 0.95), 10.5)], SKIN, 8)
        m.tube([(*(b + e * L * 0.72), 13), (*(b + e * L), 12.4)], BLACK, 8)
        if n == 'l':  # a fist round the card
            x, y, z = PALM
            m.ball(PALM, (12.5, 13, 11.5), SKIN, 7, 4)
            for k in range(4):
                m.tube([(x - 8, y - 9 + k * 6, z + 7, 4), (x + 5, y - 10 + k * 6, z + 11, 4)], SKIN if k % 2 else SKIN_HOT, 4)
        else:  # knuckles on his hip
            x, y, z = HIP
            m.ball(HIP, (12.5, 12, 11.5), SKIN, 7, 4)
            for k in range(4):
                m.tube([(x + 3 - k * 1.5, y - 8 + k * 5.4, z + 8, 3.8), (x - 9 - k * 0.5, y - 6 + k * 5.2, z + 6, 3.6)], SKIN if k % 2 else SKIN_HOT, 4)
    m.part('card')
    x, y, z = PALM
    m.plate([(x - 14, y - 52, z + 2), (x + 20, y - 45, z + 2), (x + 12, y - 3, z + 2), (x - 22, y - 10, z + 2)], 5, CARD, 1.4)
    m.plate([(x - 10, y - 46, z + 5), (x + 2, y - 43.5, z + 5), (x - 8, y - 16, z + 5), (x - 16, y - 18, z + 5)], 1.6, CARD_LT, 0)


def head(m):
    m.part('head')
    skull = m.egg((128, 60, 8), (33, 33, 30), SKIN, 13, 8)
    m.ball((128, 50, -5), (34, 24, 26), HAIR, 8, 4)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(35), 58, 6), (7, 10, 7), SKIN_DK, 7, 4)
        m.tube([(X(31), 42, 13, 3.6), (X(32), 52, 12, 2.6), (X(31), 59, 12, 1.4)], HAIR, 5)
        m.ball(skull.front(X(20), 62, -1), (7, 5, 3.4), SKIN_HOT, 6, 3)
    m.ball((128, 58, 43), (9, 8, 9), SKIN_HOT, 9, 5)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(13), 51, -1)
        m.ball(p, (10.4, 9.2, 5.4), '#fffdf6', 9, 5)
        m.ball((p[0] - s * 1.6, p[1] + 1.6, p[2] + 4.4), (3.7, 4.5, 2), INK, 7, 3)
        # The thick black V of his brows.
        m.tube([(*skull.front(X(2.5), 48, 5), 3), (*skull.front(X(12), 41.5, 6.5), 4), (*skull.front(X(25), 34, 4), 2.6)], HAIR, 6)
    top = lambda x: 70 - 3.4 * abs((x - 128) / 22) ** 2
    low = lambda x: 86 - 19 * abs((x - 128) / 22) ** 2.2
    xs = [128 + (i - 4) / 4 * 21 for i in range(9)]
    m.decal(skull, [(x, top(x), max(top(x), low(x))) for x in xs], MOUTH, 1.4, 3)
    m.decal(skull, [(x, top(x) + 0.2, top(x) + 7.5 - 4 * abs((x - 128) / 21) ** 2) for x in xs], TOOTH, 2.4, 1)
    for x in xs[1:-1:2]:
        m.strip(skull.front(x, top(x) + 0.4, 2.6), skull.front(x, top(x) + 6.4, 2.6), 0.9, '#b7a98a')
    m.part('jaw')
    chin = m.egg((128, 86, 12), (26, 15, 26), SKIN, 11, 6)
    m.decal(chin, [(x, 79 + 1.4 * abs((x - 128) / 14) ** 2, 85 - 3 * abs((x - 128) / 14) ** 2) for x in (114, 119, 124, 128, 132, 137, 142)], TOOTH, 1.4, 1)
    m.lie(chin, [(120, 92), (128, 93.5), (136, 92)], SKIN_DK, 1.5)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(12.5), 51, 9, BACK)
        m.tube([(*skull.front(X(4), 37, 3 - BACK), 2.4), (*skull.front(X(14), 38.5, 4 - BACK), 3.6), (*skull.front(X(24), 44, 2 - BACK), 2.4)], HAIR, 5)
    m.tube([(*skull.front(128 + d, y, 1 - BACK), 3) for d, y in ((-13, 84), (-7, 78.5), (0, 77), (7, 78.5), (13, 84))], '#8e3a3a', 5)
    # The moustache: two waxed wings that lift and droop on their own.
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'stache_{n}')
        m.tube(spline([(X(0), 66, 38, 4), (X(9), 66.5, 39, 5.4), (X(21), 68, 34, 4.4), (X(33), 65, 27, 3), (X(40), 57, 25, 2.2), (X(36), 52, 25, 1.6)], 9), HAIR, 6)
    m.part('whistle')
    m.side_lathe(80, [(138, 0), (139, 7), (141, 9), (151, 9), (153, 7), (154, 0)], TIN, 10, 52)
    m.box((146, 72, 45), (11, 7, 19), TIN, 1.5, (-22, 0, 0))
    m.box((146, 72, 54), (9, 3, 7), INK, 0)
    m.ball((157, 80, 52), (3.4, 3.4, 3.4), TIN_DK, 6, 3)


def hat(m):
    m.part('hat')
    m.lathe(128, [(5, 0), (7, 15), (14, 28), (25, 35), (33, 36), (37, 34)], lambda i, j: BLACK if i < 4 else BLACK_LT, 12, 2, 0.96)
    m.ball((128, 6, 4), (5, 3.4, 5), BLACK_LT, 7, 3)
    for s in (-1, 0, 1):  # its seams
        m.tube([(128 + s * 13, 9, 15, 1.2), (128 + s * 20, 18, 28, 1.2), (128 + s * 22, 32, 31, 1.2)], BLACK_LT, 3)
    m.tube([(128, 32, 24, 35), (128, 28, 42, 31), (128, 25, 54, 21)], BLACK, 11, 0.13)


def build():
    m = BossModel('referee_rig')
    legs(m)
    shirt(m)
    arms(m)
    head(m)
    hat(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), stache_l=(0, -26, 0), stache_r=(0, 26, 0), jaw=(-5, 0, 0, 0, 0, 1), whistle=(30, 0, 0, 1, -2, -12))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 54 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.8, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.8, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    ease = dict(arm_l=(0, 4, 0))

    def idle(p):
        # He rocks on his heels, belly out, and wags the card at you.
        return over(ease, squat(6 + f(2 * p, 4), f(p, 2.6)), dict(
            chest=(-3 + f(2 * p, 2.5), f(p, -4), f(p, 7, .1)), head=(2 + f(2 * p, 3, .2), f(p, 7, -.05), f(p, -13, .1)), hat=(f(2 * p, 2, .1), 0, 0),
            jaw=(max(0.0, f(2 * p, 6)), 0, 0), arm_l=(f(p, 5), f(2 * p, 6), 0), fore_l=(0, f(2 * p, 9, -.1), 0), card=(0, f(2 * p, 14, -.2), 0),
            arm_r=(0, f(2 * p, 4, .3), 0), stache_l=(0, 3 + f(4 * p, 7), 0), stache_r=(0, -3 - f(4 * p, 7), 0), whistle=(f(2 * p, 5), 0, 0)))

    def gloat(p):
        # A great belly laugh, knees up in turn, the card pumped at the crowd.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(15 - 12 * q, f(p, 4)), dict(
            hips=(0, 0, 0, 0, 0, 4 * q), thigh_l=(-36 * max(0.0, h), 0, 0), shin_l=(46 * max(0.0, h), 0, 0), thigh_r=(-36 * max(0.0, -h), 0, 0), shin_r=(46 * max(0.0, -h), 0, 0),
            chest=(-8 + 12 * q, f(p, -9), 0), head=(-10 + 14 * q, f(p, 12, .05), 0), hat=(0, f(p, -8, .1), 0, 0, 0, 3 * q), jaw=(6 + 16 * q, 0, 0),
            stache_l=(0, 22 * q, 0), stache_r=(0, -22 * q, 0), arm_l=(0, 8 + 22 * q, 0), fore_l=(0, -8 - 24 * q, 0), card=(0, f(2 * p, 18), 0), arm_r=(0, -18 * q, 0), whistle=(10 * q, 0, 0)))
    # He blows, card on high, his kicking leg drawn right back.
    cocked = dict(
        hips=(0, 0, 0, 0, 0, -1.4), chest=(4, -3, 14), head=(-8, 2, -10), hat=(-6, 0, 0), jaw=(16, 0, 0), stache_l=(0, 20, 0), stache_r=(0, -20, 0),
        arm_l=(0, 34, 0), fore_l=(0, -46, 0), card=(0, 4, 0), arm_r=(0, -52, 0), fore_r=(0, -58, 0), whistle=(-10, 0, 0),
        thigh_l=(-10, 5, 0), shin_l=(14, 0, 0), thigh_r=(38, -12, 0), shin_r=(66, 0, 0))
    shake = lambda k: over(cocked, dict(head=(0, -3 * k, 0), whistle=(6 * k, 5 * k, 0), card=(0, 9 * k, 0), hat=(0, 3 * k, 0), stache_l=(0, 9 * k, 0), stache_r=(0, 9 * k, 0), jaw=(3 * k, 0, 0), shin_r=(6 * k, 0, 0)))
    gather = over(squat(26), dict(chest=(10, 6, -8), head=(-6, -6, 0), arm_l=(20, -20, 0), arm_r=(16, 0, 0), hat=(5, 0, 0), jaw=(-4, 0, 0)))
    attack = once(24, [(0, ease), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    kick = dict(
        hips=(0, 0, 0, -1, -5, 2), chest=(-10, 5, -26), head=(8, -3, 16), hat=(-12, 0, 0, 0, 0, 2), jaw=(24, 0, 0), stache_l=(-14, 14, 0), stache_r=(-14, -14, 0),
        arm_l=(20, -30, 0), fore_l=(20, -8, 0), card=(0, -20, 0), arm_r=(-30, -70, 0), fore_r=(0, -50, 0), whistle=(20, 0, 0),
        thigh_l=(10, 6, 0), shin_l=(4, 0, 0), thigh_r=(-88, 6, 0), shin_r=(6, 0, 0))
    after = over(squat(14), dict(chest=(8, 0, -8), arm_l=(10, -10, 0), jaw=(6, 0, 0), hat=(4, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, kick), (6, over(kick, dict(chest=(-3, 0, 0), shin_r=(-8, 0, 0)))), (10, after), (15, ease)])
    knock = over(DAZE, dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-18, -8, 12), head=(-14, 10, 10), hat=(-6, 24, 0, 3, 0, 12), arm_l=(10, 40, 0), fore_l=(0, -64, 0), card=(0, 40, 0), arm_r=(10, -60, 0), fore_r=(0, -40, 0),
        thigh_l=(-26, 8, 0), shin_l=(20, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), stache_l=(-10, 44, 0), stache_r=(-10, -44, 0)))
    limp = dict(arm_l=(8, -52, 0), fore_l=(14, -128, 0), card=(0, 10, 0), arm_r=(10, 40, 0), fore_r=(6, -70, 0))
    buckle = over(DAZE, squat(20), dict(chest=(10, 6, -6), head=(0, -10, -6), hat=(-6, -8, 0), arm_l=(16, -30, 0), fore_l=(0, -50, 0), arm_r=(16, 20, 0), stache_l=(0, -10, 0), stache_r=(0, 10, 0)))
    hit = once(12, [(0, over(DAZE, ease)), (2, knock), (6, buckle), (9, over(DAZE, ease, squat(8), dict(head=(-4, 5, 0)))), (12, over(DAZE, ease))])

    def dizzy(p):
        # Soaked: knees going, head rolling, the card trailing from his hand.
        return over(DAZE, limp, squat(14 + f(2 * p, 6), f(p, 4)), dict(
            chest=(11 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(-6 + f(p, 7, .3), f(p, 14, .1), f(p, 13, .2)), hat=(-4, 7 + f(p, 8, -.1), 0),
            arm_l=(f(p, 10, .2), f(p, 6), 0), arm_r=(f(p, 10, .7), f(p, 6), 0), card=(0, f(p, 16, .1), 0), stache_l=(0, f(p, 6), 0), stache_r=(0, f(p, 6), 0), whistle=(f(p, 14), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, limp, dict(
        hips=(-8, 0, 0, 2, 3, -17 + up), thigh_l=(-74 + k, 24, 0), shin_l=(8 - k, 0, 0), thigh_r=(-68 + k, -28, 0), shin_r=(4, 0, 0),
        chest=(15 + k, 7, 0), head=(-6 + k, 10, 8), hat=(-4 + k, 10, 0), arm_l=(6, 6, 0), arm_r=(6, -6, 0), card=(0, 62, 0), stache_l=(0, -10, 0), stache_r=(0, 10, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-12, -16, 20), head=(-10, -12, 0), hat=(-10, -18, 0, 0, 0, 3), arm_l=(0, 20, 0), fore_l=(0, -60, 0), card=(0, 60, 0), arm_r=(0, -70, 0), fore_r=(0, -50, 0),
                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    defeat = once(34, [(0, over(DAZE, ease)), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    return {
        'idle': cycle(56, 4, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, gloat),
    }


if __name__ == '__main__':
    ends(build, BONES, clips(), 'referee_rig')
