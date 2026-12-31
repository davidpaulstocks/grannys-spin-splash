"""Black Bart, the Wild West's villain: a big black hat, a red bandana, a long brown coat, a coil of rope and a sack that is not his (docs/WORLD_SALOON_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/bart_idle.webp). His bandana hides a roar: it slips down when he winds up, a lasso turning over his head.
Run: blender -b --python bart_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from saloon_plan import RED_, RED_D, RED_L, ROPE, ROPE_D, TAU, boot, hat, kerchief, fang  # noqa: E402

COAT, COAT_DK, COAT_LT, LINING = '#8a5038~leather', '#5f3430~leather', '#b87450~leather', '#4a2836'
VEST, VEST_DK, SHIRT, PANTS, PANTS_DK = '#d2a348', '#a5762f', '#f1e6cf', '#4d5d88', '#38446b'
SKIN, SKIN_DK, HAIR, FELT, FELT_LT, BAND = '#f2b48c', '#d8895f', '#3d2523', '#3b3a4c', '#5b5a72', '#c98a3a'
SACK, SACK_DK = '#ecd9a4', '#c4a468'
#: How far the beaten face waits inside the skull, px.
BACK = 25
HAND_L, HAND_R = (64, 172, 16), (208, 116, 24)
SK = (128, 64, 8)
BONES = {
    'hips': ((128, 176, 0), (128, 164, 0), None),
    'chest': ((128, 168, 0), (128, 110, 0), 'hips'),
    'head': ((128, 94, 6), (128, 50, 6), 'chest'),
    'hat': ((128, 46, 4), (128, 10, 4), 'head'),
    'ok': ((128, 58, 20), (128, 48, 20), 'head'),
    'brow_l': ((116, 52, 36), (96, 44, 36), 'head'),
    'brow_r': ((140, 52, 36), (160, 44, 36), 'head'),
    'daze': ((128, 58, 0), (128, 48, 0), 'head'),
    'mask': ((128, 72, 34), (128, 110, 40), 'head'),
    'jaw': ((128, 80, 8), (128, 96, 30), 'head'),
    'tail_l': ((106, 164, -10), (88, 214, -16), 'hips'),
    'tail_r': ((150, 164, -10), (168, 214, -16), 'hips'),
    'arm_l': ((92, 112, 0), (68, 142, 4), 'chest'),
    'fore_l': ((68, 142, 4), (64, 168, 14), 'arm_l'),
    'coil': ((64, 172, 16), (64, 214, 16), 'fore_l'),
    'loop': ((64, 172, 16), (64, 214, 16), 'fore_l'),
    'arm_r': ((164, 112, 0), (192, 142, 6), 'chest'),
    'fore_r': ((192, 142, 6), (206, 118, 20), 'arm_r'),
    'sack': ((208, 112, 26), (208, 170, 26), 'fore_r'),
    'thigh_l': ((110, 178, 0), (102, 206, 3), 'hips'),
    'shin_l': ((102, 206, 3), (98, 234, 0), 'thigh_l'),
    'thigh_r': ((146, 178, 0), (154, 206, 3), 'hips'),
    'shin_r': ((154, 206, 3), (158, 234, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(128, [(160, 36), (168, 38), (182, 35), (192, 22), (194, 0)], PANTS, 11, 0, 0.74)
    m.lathe(128, [(160, 38.5), (160, 40), (171, 40), (171, 38.5)], '#6b3a2a~leather', 12, 0, 0.78)
    m.box((128, 165.5, 32), (18, 15, 5), GOLD, 2)
    m.box((128, 165.5, 34), (9, 7, 3), '#6b3a2a', 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 17), (hip[0] + s * 4, 192, 2, 16), (*knee, 13.5)], PANTS, 8)
        m.box((knee[0] - s * 1, knee[1] - 5, knee[2] + 13), (12, 11, 3), '#e08a4e', 0, (0, 0, 12 * s))
        m.part(f'shin_{n}')
        m.tube([(*knee, 13), (knee[0] + s * 1, 214, 3, 13)], PANTS_DK, 8)
        boot(m, foot[0], foot[1] - 2, foot[2], s, 1.42)
        # The coat's skirts: a leaf each side, hanging behind his knees.
        m.part(f'tail_{n}')
        X = lambda d: 128 + s * d
        m.solid([(X(38), 160, 14), (X(6), 160, -26), (X(58), 216, 6), (X(10), 218, -30), (X(33), 160, 9), (X(6), 160, -20), (X(52), 214, 2), (X(10), 214, -24), (X(40), 226, -22), (X(38), 221, -18)],
                [f if s > 0 else f[::-1] for f in ((0, 2, 8), (0, 8, 1), (1, 8, 3), (4, 9, 6), (4, 5, 9), (5, 7, 9), (0, 1, 5, 4), (2, 0, 4, 6), (8, 2, 6, 9), (3, 8, 9, 7), (1, 3, 7, 5))][::1], COAT_DK)


def chest(m):
    m.part('chest')
    # The coat open over a mustard vest.
    m.lathe(128, [(98, 20), (103, 34), (114, 41), (134, 40), (152, 38), (166, 40)], COAT, 12, -3, 0.8)
    vest = m.egg((128, 136, 8), (28, 42, 29), VEST, 10, 5)
    m.lie(vest, [(128, 106), (128, 134), (128, 168)], VEST_DK, 1.6, 3)
    for y in (126, 140, 154):
        m.ball(vest.front(132, y, 0.6), (3, 3, 1.8), GOLD, 6, 2)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        # Wide lapels and a turned-up collar.
        m.plate([(X(10), 98, 26), (X(28), 92, 14), (X(38), 112, 22), (X(24), 126, 34), (X(31), 134, 32), (X(24), 166, 34), (X(19), 166, 35)][::s], 5, COAT_LT, 1)
        m.box((X(33), 146, 24), (14, 4, 4), COAT_DK, 0, (0, s * 40, s * 8))
    m.tube([(128, 104, 0, 18), (128, 88, 6, 17)], SKIN_DK, 9)


def hand(m, at, colour=SKIN, s=1):
    """A fist: a palm and four knuckles curled across its front."""
    x, y, z = at
    m.ball(at, (12, 12.5, 11.5), colour, 7, 4)
    for k in range(4):
        m.tube([(x - s * 9, y - 8.4 + k * 5.6, z + 7, 3.9), (x + s * 5, y - 9 + k * 5.6, z + 11, 3.9)], colour if k % 2 else SKIN_DK, 3)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        q = (a + b) / 2
        m.tube([(*a, 15), (*q, 15), (*b, 13)], COAT, 8)
        m.ball(tuple(a), (16.5, 15, 16), COAT_LT, 7, 4)
        m.part(f'fore_{n}')
        d = c - b
        m.ball(tuple(b), (13.4, 13.4, 13.4), COAT, 6, 3)
        m.tube([(*b, 13), (*(b + d * 0.7), 13.6)], COAT, 7)
        m.tube([(*(b + d * 0.55), 15.6), (*(b + d * 0.92), 16)], COAT_LT, 7)
        hand(m, HAND_L if s < 0 else HAND_R, SKIN, -s)
    m.part('coil')
    x, y, z = HAND_L
    for k in range(2):
        n = 9
        m.tube([(x - 2 + k * 3 + math.sin(TAU * j / n) * (17 + k * 2), y + 24 + k - math.cos(TAU * j / n) * (26 + k * 2), z + (k - 1) * 6 + math.sin(TAU * j / n) * 4, 2.9) for j in range(n)], ROPE if k % 2 else ROPE_D, 4, 1.0, True)
    m.tube([(x - 16, y + 40, z, 2.8), (x - 24, y + 54, z + 4, 2.8), (x - 22, y + 64, z + 8, 3.4)], ROPE, 4)
    m.part('loop')
    # The lasso, drawn hanging: when his arm goes up it stands over him, flat, and turns about the rope.
    m.tube(spline([(x, y + 4, z, 2.6), (x + 2, y + 18, z + 4, 2.6), (x - 6, y + 30, z + 10, 2.6), (x - 4, y + 36, z + 18, 2.6)], 5), ROPE, 5)
    m.ball((x - 4, y + 36, z + 18), (5, 5, 5), ROPE_D, 6, 4)
    n = 18
    m.tube([(x + 32 + math.sin(TAU * j / n) * 50, y + 38 + 5 * math.sin(TAU * 2 * j / n), z + math.cos(TAU * j / n) * 38, 3.1) for j in range(n)], lambda i, j: ROPE if i % 2 else ROPE_D, 4, 1.0, True)
    m.part('sack')
    x, y, z = HAND_R
    m.tube([(x, y - 22, z, 12), (x, y - 14, z, 7), (x, y + 6, z, 7), (x, y + 18, z, 17), (x + 2, y + 40, z, 28), (x + 3, y + 58, z, 29), (x + 3, y + 72, z, 14)], lambda i, j: SACK_DK if i < 2 else SACK, 8)
    m.tube([(x + math.sin(TAU * j / 8) * 9.5, y + 11, z + math.cos(TAU * j / 8) * 9.5, 2.6) for j in range(8)], ROPE_D, 4, 1.0, True)
    # A dollar coin stitched on the front, and one more peeping out of a tear.
    m.turned((x + 3, y + 48, z + 26), (0, 0, 1), [(0, 0), (0, 13), (4, 13), (4, 0)], GOLD, 9)
    m.turned((x + 3, y + 48, z + 29), (0, 0, 1), [(0, 0), (0, 8), (2.6, 8), (2.6, 0)], '#c98f2e~gold', 5)


def head(m):
    m.part('head')
    skull = m.egg(SK, (34, 34, 30), SKIN, 12, 7)
    m.ball((128, 56, -6), (35.5, 32, 27), HAIR, 9, 5)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(35), 66, 5), (6.5, 10, 7), SKIN_DK, 7, 4)
        m.tube([(X(31), 48, 14, 4.5), (X(32), 64, 14, 4), (X(31), 78, 13, 2)], HAIR, 5)
    m.ball(skull.front(128, 69, 3), (9, 8.4, 9), SKIN_DK, 8, 5)
    # The roar behind the bandana.
    top = lambda x: 76 + 5 * abs((x - 128) / 20) ** 2
    low = lambda x: 98 - 5 * abs((x - 128) / 20) ** 4
    xs = [128 + (i - 4) / 4 * 19 for i in range(9)]
    m.decal(skull, [(x, top(x) - 2, max(top(x), low(x) + 1.5)) for x in xs], SKIN_DK, 0.9, 2)
    m.decal(skull, [(x, top(x), max(top(x), low(x))) for x in xs[0:9]], MOUTH, 1.6, 2)
    m.decal(skull, [(x, top(x) + 0.2, top(x) + 6.4 - 2.5 * abs((x - 128) / 19) ** 2) for x in xs], TOOTH, 2.6, 1)
    m.part('jaw')
    chin = m.egg((128, 92, 11), (24, 13, 25), SKIN, 11, 6)
    m.decal(chin, [(x, 85 + 1.6 * abs((x - 128) / 14) ** 2, 90 - 2 * abs((x - 128) / 14) ** 2) for x in (113, 118, 123, 128, 133, 138, 143)], TOOTH, 1.4, 1)
    m.ball((128, 88, 32), (9, 4, 7), '#e5657a', 5, 2)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(14), 58, -1.6)
        m.ball(p, (11.6, 9.8, 5.6), '#fffdf6', 10, 5)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 4.8), (4.2, 5, 2), INK, 7, 3)
        m.ball((p[0] - s * 2 - 1.4, p[1] - 1, p[2] + 6.6), 1.3, WHITE, 4, 2)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'brow_{n}')
        m.tube([(*skull.front(X(2), 57, 5.5), 2.6), (*skull.front(X(13), 50, 7), 5), (*skull.front(X(27), 44, 5), 3)], HAIR, 6)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(14), 58, 10.4, BACK)
        m.tube([(*skull.front(X(4), 43, 3 - BACK), 2.4), (*skull.front(X(15), 45, 4 - BACK), 3.8), (*skull.front(X(26), 52, 2 - BACK), 2.4)], HAIR, 5)
    m.part('mask')
    # The bandana, tied behind one ear.
    kerchief(m, 128, 68, 33, 37, 54, 0.62)
    m.tube([(*skull.front(X_, y, 1.4), 4.2) for X_, y in ((98, 66), (108, 67), (118, 68.5), (128, 69), (138, 68.5), (148, 67), (158, 66))], RED_L, 5)
    for k, (dx, dy) in enumerate(((-24, -8), (-20, 14))):
        m.tube([(92, 70, 0, 4), (92 + dx * 0.6, 70 + dy * 0.7, 0, 8), (92 + dx, 70 + dy * 1.3, -2, 2)], RED_ if k else RED_L, 5, 0.45)
    m.ball((92, 70, 1), (7, 7, 7), RED_D, 6, 4)
    m.tube([(94, 70, 4, 5), (100, 70, 14, 5)], RED_D, 5)
    m.tube([(162, 70, -6, 5), (160, 69, 14, 5)], RED_D, 5)
    m.part('hat')
    hat(m, 128, 37, 2, 1.3, FELT, BAND, FELT_LT, 17, 0.86, 16)


#: His head is a cartoon's: everything on it grows about the neck.
BIG, NECK = 1.12, (128, 98, 6)
CROWN = ('head', 'hat', 'ok', 'brow_l', 'brow_r', 'daze', 'mask', 'jaw')


def grown(p):
    return tuple(c + (a - c) * BIG for a, c in zip(p, NECK))


for _n in CROWN[1:]:
    BONES[_n] = (grown(BONES[_n][0]), grown(BONES[_n][1]), BONES[_n][2])


def build():
    m = BossModel('bart_rig')
    legs(m)
    chest(m)
    arms(m)
    head(m)
    for n in CROWN:
        m.parts[n][0][:] = [grown(v) for v in m.parts[n][0]]
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, 0, 0, 0, OUT, 0), brow_r=(0, 0, 0, 0, OUT, 0))
AWAY = (0, 0, 0, 0, 0, 0, 0.002)


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 56 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.8, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.8, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # A gunslinger's sway, thumbs itching: the sack weighed in one hand, the rope swung in the other, eyes left and right under the brim.
        return over(squat(6 + f(2 * p, 3.5), f(p, 3)), dict(
            chest=(-2 + f(2 * p, 2.5), f(p, -4), f(p, 8, .1)), head=(4 + f(2 * p, 3, .2), f(p, 6, -.05), f(p, -17, .1)), hat=(-7 + f(2 * p, 2, .1), 0, 0),
            mask=(f(2 * p, 6, .15), 0, 0), brow_l=(0, f(2 * p, 5), 0), brow_r=(0, f(2 * p, 5, .3), 0), tail_l=(f(p, 6), f(p, 5, .1), 0), tail_r=(f(p, 6, .4), f(p, 5, .2), 0),
            arm_l=(f(p, 8), 8 + f(p, 5, .2), 0), fore_l=(-8 + f(p, 8, .1), 0, 0), coil=(f(2 * p, 14), f(p, 16, .2), 0),
            arm_r=(f(p, -4), -4, 0), fore_r=(0, f(2 * p, 11, .1), 0), sack=(f(2 * p, 6), -f(2 * p, 11, .1) + f(p, 10), 0)))

    def gloat(p):
        # He tips back and laughs behind the mask, the sack pumped over his head.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(16 - 13 * q, f(p, 4)), dict(
            hips=(0, 0, 0, 0, 0, 4 * q), chest=(-9 + 10 * q, f(p, -8), 0), head=(-12 + 16 * q, f(p, 10, .05), 0), hat=(0, f(p, -8, .1), 0, 0, 0, 3 * q),
            mask=(-14 * q, 0, 0, 0, 0, -1.5 * q), jaw=(12 * q, 0, 0), brow_l=(0, 10 * q, 0), brow_r=(0, -10 * q, 0), tail_l=(10 * q, 8 * q, 0), tail_r=(10 * q, -8 * q, 0),
            arm_l=(0, 34 + 10 * h, 0), fore_l=(0, -70, 0), coil=(0, 30 + f(2 * p, 14), 0), arm_r=(0, -34 - 22 * q, 0), fore_r=(0, 12, 0), sack=(0, 24 + 14 * q + f(2 * p, 14), 0)))
    # The lasso turns over his head, the bandana is down, and he roars.
    cocked = dict(
        hips=(0, 0, 0, 0, 0, -1.6), chest=(-6, 3, 12), head=(-4, -3, -12), hat=(-14, 0, 0), mask=(16, 0, 0, 0, -1, -11.5), jaw=(6, 0, 0, 0, 0, -4), brow_l=(0, -8, 0), brow_r=(0, 8, 0),
        arm_l=(0, 92, 0), fore_l=(0, 80, 0), coil=AWAY, arm_r=(10, 12, 0), fore_r=(0, 28, 0), sack=(0, -38, 0), tail_l=(-16, 12, 0), tail_r=(-16, -12, 0),
        thigh_l=(-8, 14, 0), shin_l=(10, 0, 0), thigh_r=(-4, -18, 0), shin_r=(12, 0, 0))
    spin = lambda k, turn: over(cocked, dict(head=(0, -3 * k, 0), hat=(0, 3 * k, 0), jaw=(4 * k, 0, 0), loop=(0, 0, turn), fore_l=(5 * k, 6 * k, 0), sack=(0, 8 * k, 0), tail_l=(6 * k, 0, 0), tail_r=(-6 * k, 0, 0), chest=(0, 1.5 * k, 0)))
    gather = over(squat(24), dict(chest=(10, 5, -10), head=(-6, -4, 6), arm_l=(20, 20, 0), fore_l=(0, 20, 0), hat=(5, 0, 0), loop=AWAY, coil=(0, 20, 0)))
    rest = dict(arm_l=(0, 8, 0), loop=AWAY)
    attack = once(24, [(0, rest), (5, gather), (9, spin(1, 90)), (12, spin(-1, 200)), (15, spin(1, 310)), (18, spin(-1, 420)), (21, spin(1, 530)), (24, spin(0, 640))])
    fling = dict(
        hips=(0, 0, 0, 0, -6, -3), thigh_l=(28, 8, 0), shin_l=(8, 0, 0), thigh_r=(-38, -8, 0), shin_r=(34, 0, 0), chest=(20, 8, 26), head=(-12, -4, -14), hat=(-10, 0, 0, 0, 0, 1), mask=(20, 0, 0, 0, -1, -11), jaw=(14, 0, 0, 0, 0, -2),
        arm_l=(-96, 20, 0), fore_l=(-10, 0, 0), coil=AWAY, loop=(-70, 0, 700), arm_r=(24, -20, 0), sack=(-20, -20, 0), tail_l=(-34, 10, 0), tail_r=(-34, -10, 0))
    after = over(squat(14), dict(chest=(10, 0, 10), arm_l=(-20, 14, 0), mask=(4, 0, 0, 0, 0, -5), loop=AWAY, hat=(4, 0, 0), tail_l=(12, 0, 0), tail_r=(12, 0, 0)))
    throw = once(15, [(0, spin(0, 640)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0)))), (10, after), (15, rest)])
    knock = over(DAZE, dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-18, -8, 12), head=(-14, 10, 10), hat=(-10, 24, 0, 3, 0, 13), mask=(-50, 0, 0), loop=AWAY, coil=(0, 40, 0), arm_l=(10, 70, 0), fore_l=(0, 20, 0), arm_r=(10, -50, 0), sack=(-20, 40, 0),
        thigh_l=(-26, 8, 0), shin_l=(20, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), tail_l=(30, 24, 0), tail_r=(30, -24, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(10, 6, -6), head=(4, -10, -6), hat=(-2, -10, 0, 0, 0, 1), mask=(24, 0, 0), loop=AWAY, arm_l=(16, 0, 0), arm_r=(16, 12, 0), sack=(-10, -20, 0)))
    dazed = over(DAZE, dict(loop=AWAY, arm_l=(0, 8, 0)))
    limp = dict(loop=AWAY, arm_l=(8, -10, 0), fore_l=(10, 0, 0), arm_r=(10, 34, 0), fore_r=(0, 128, 0), sack=(-14, -166, 0))
    hit = once(12, [(0, dazed), (2, knock), (6, buckle), (9, over(dazed, squat(8), dict(head=(-4, 5, 0)))), (12, dazed)])

    def dizzy(p):
        # Wringing wet: knees going, head rolling, the sack dragging in the dust.
        return over(DAZE, limp, squat(14 + f(2 * p, 6), f(p, 4)), dict(
            chest=(12 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(-4 + f(p, 7, .3), f(p, 14, .1), f(p, 13, .2)), hat=(4, 9 + f(p, 8, -.1), 0, 1, 0, -1), mask=(f(2 * p, 8), f(p, 6), 0),
            arm_l=(f(p, 12, .2), f(p, 6), 0), arm_r=(f(p, 8, .7), f(p, 5), 0), coil=(f(p, 18), f(p, 14, .2), 0), sack=(f(p, 8), f(p, 6), 0), tail_l=(f(p, 8), 0, 0), tail_r=(f(p, 8, .3), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, limp, dict(
        hips=(-8, 0, 0, 2, 3, -17 + up), thigh_l=(-74 + k, 24, 0), shin_l=(8 - k, 0, 0), thigh_r=(-68 + k, -28, 0), shin_r=(4, 0, 0), tail_l=(-30, 40, 0), tail_r=(-30, -40, 0),
        chest=(14 + k, 7, 0), head=(-4 + k, 10, 8), hat=(12 + k, 14, 0, 1, -2, -4), mask=(k, 0, 0), arm_l=(6, 14, 0), arm_r=(6, -16, 0), coil=(-40, 30, 0), sack=(-30, 60, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-12, -16, 20), head=(-10, -12, 0), hat=(-10, -18, 0, 0, 0, 4), mask=(-20, 0, 0), loop=AWAY, arm_l=(0, 60, 0), arm_r=(0, -60, 0), sack=(0, 40, 0), coil=(0, 40, 0),
                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), tail_l=(20, 20, 0), tail_r=(20, -20, 0)))
    defeat = once(34, [(0, dazed), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    out = {
        'idle': cycle(56, 4, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, gloat),
    }
    return shown_only(out, 'loop')


if __name__ == '__main__':
    ends(build, BONES, clips(), 'bart_rig')
