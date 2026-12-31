"""Sir Howzat, the Cricket Pitch's villain: a long sour umpire in a cream coat and a sun hat, one finger always up: OUT!
(docs/WORLD_CRICKET_2026-12-30.md). He bowls his bats overarm.
Drawn over his painting (public/sprites/visitors/howzat_idle.webp). Run: blender -b --python howzat_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT = '#f3e5c0', '#cdb98c', '#fff5da'
SKIN, SKIN_DK, SOCKET, HAIR = '#ecc9ae', '#c99a86', '#8d6a78', '#c9c6cf'
BLACK, BLACK_LT, SHIRT, SHOE_B, SOLE = '#33313f', '#55526a', '#fdfaf0', '#6a4030~leather', '#2f2530'
CLUB, BADGE = '#3b78c2', '#ffc93c'
#: How far the beaten face waits inside the skull, px.
BACK = 24
CX = 134
BONES = {
    'hips': ((CX, 158, 0), (CX, 146, 0), None),
    'chest': ((CX, 146, 0), (CX, 100, 0), 'hips'),
    'head': ((CX, 86, 4), (CX, 50, 8), 'chest'),
    'hat': ((CX, 30, 4), (CX, 4, 4), 'head'),
    'ok': ((CX, 50, 20), (CX, 40, 20), 'head'),
    'jaw': ((CX, 66, 6), (CX, 82, 22), 'head'),
    'daze': ((CX, 50, 0), (CX, 40, 0), 'head'),
    'tie': ((CX, 96, 32), (CX, 130, 36), 'chest'),
    'arm_l': ((104, 96, 0), (84, 122, 6), 'chest'),
    'fore_l': ((84, 122, 6), (68, 86, 20), 'arm_l'),
    'hand_l': ((68, 84, 20), (66, 40, 24), 'fore_l'),
    'arm_r': ((164, 96, 0), (177, 128, 4), 'chest'),
    'fore_r': ((177, 128, 4), (174, 156, 14), 'arm_r'),
    'hand_r': ((174, 156, 14), (172, 182, 18), 'fore_r'),
    'skirt_l': ((118, 148, 14), (112, 192, 18), 'hips'),
    'skirt_r': ((150, 148, 14), (156, 192, 18), 'hips'),
    'skirt_b': ((CX, 148, -20), (CX, 192, -26), 'hips'),
    'thigh_l': ((120, 162, 0), (117, 196, 3), 'hips'),
    'shin_l': ((117, 196, 3), (114, 229, 0), 'thigh_l'),
    'thigh_r': ((148, 162, 0), (151, 196, 3), 'hips'),
    'shin_r': ((151, 196, 3), (154, 229, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(CX, [(138, 0), (139, 27), (156, 29), (170, 26), (174, 0)], BLACK, 11, 0, 0.74)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 14.5), (*knee, 12)], BLACK, 8)
        m.part(f'shin_{n}')
        m.tube([(*knee, 12), (knee[0] + s, 214, 2, 11.5), (foot[0], 226, 2, 13.5)], lambda i, j: BLACK_LT if j == 2 else BLACK, 8)
        x, y, z = foot
        m.ball((x + s * 5, y + 5, z + 13), (12.5, 9, 26), SHOE_B, 8, 4)
        m.box((x + s * 5, y + 12.5, z + 13), (23, 5, 49), SOLE, 0)
        m.tube([(x + s * 5 - 7, y - 1, z + 19, 2), (x + s * 5 + 7, y - 1, z + 19, 2)], SOLE, 4)


def flap(m, name, a0, a1, colour, n=5, pocket=None):
    """A panel of the coat's skirt: a thick curved sheet round the hips from angle `a0` to `a1` (degrees, 0 toward the eye), flaring down."""
    m.part(name)
    rows = []
    for y, r in ((143, 30), (160, 34), (178, 39), (194, 45)):
        arc = [math.radians(a0 + (a1 - a0) * i / (n - 1)) for i in range(n)]
        sag = 3 if y > 190 else 0
        out = [(CX + math.sin(a) * r, y + sag * math.cos(3 * a), math.cos(a) * r * 0.8) for a in arc]
        ins = [(CX + math.sin(a) * (r - 4.5), y, math.cos(a) * (r - 4.5) * 0.8) for a in reversed(arc)]
        rows.append(out + ins)
    m.rings(rows, lambda i, j: COAT_DK if j >= n - 1 else (COAT_LT if i == 2 else colour))
    if pocket is not None:
        t = math.radians(pocket)
        x, z = CX + math.sin(t) * 39, math.cos(t) * 39 * 0.8
        m.box((x, 169, z), (21, 21, 5), COAT_LT, 0, (0, pocket * 0.9, 0))
        m.box((x, 160, z - 0.6), (24, 6, 7), COAT_DK, 0, (0, pocket * 0.9, 0))


def coat(m):
    flap(m, 'skirt_l', -100, -4, COAT, 6, -48)
    flap(m, 'skirt_r', 4, 100, COAT, 6, 48)
    flap(m, 'skirt_b', 88, 272, COAT, 8)
    m.part('chest')
    trunk = Face(m.lathe(CX, [(80, 10), (84, 22), (92, 31), (104, 33.5), (126, 31), (146, 32), (152, 0)], COAT, 14, 0, 0.78))
    for s in (-1, 1):  # shoulders like a coat hanger's
        m.ball((CX + s * 26, 95, 0), (15, 12, 15), COAT, 7, 4)
    m.decal(trunk, [(CX - 13, 84, 85), (CX - 7, 84, 104), (CX, 84, 119), (CX + 7, 84, 104), (CX + 13, 84, 85)], SHIRT, 1.4, 2)
    m.tube([(CX, 92, 0, 14), (CX, 78, 6, 12.5)], SKIN_DK, 7)
    for s in (-1, 1):
        X = lambda d: CX + s * d
        # Shirt collar and the coat's long lapels.
        m.plate([(X(0), 91, 31), (X(4), 83, 27), (X(16), 80, 19), (X(14), 93, 28)][::s], 4, SHIRT, 0)
        m.plate([(X(1), 122, 29.5), (X(8), 106, 30), (X(16), 82, 22), (X(27), 86, 16), (X(29), 101, 21), (X(22), 103, 26)][::s], 5, COAT_LT, 0)
    m.lie(trunk, [(CX + 1, 122), (CX + 1, 134), (CX + 1, 147)], COAT_DK, 1.4)
    for y in (127, 141):
        p = trunk.front(CX + 7, y, 1)
        m.ball(p, (4.2, 4.2, 2.6), BLACK_LT, 6, 3)
    p = trunk.front(CX + 21, 113, 1)  # the club's badge
    m.box(p, (13, 13, 4), CLUB, 0, (0, 28, 0))
    m.box((p[0] + 0.8, p[1], p[2] + 1.6), (5, 13, 3), BADGE, 0, (0, 28, 0))
    m.part('tie')
    m.ball((CX, 93, 31), (6, 5.4, 4.4), BLACK, 7, 4)
    m.plate([(CX - 3.6, 97, 32), (CX + 3.6, 97, 32), (CX + 8, 122, 35), (CX, 131, 36), (CX - 8, 122, 35)], 4, BLACK, 0)
    m.strip((CX - 6, 110, 36.6), (CX + 6, 105, 36.2), 3, CLUB)
    m.strip((CX - 7, 121, 38), (CX + 7, 115, 37.4), 3, CLUB)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.tube([(*a, 13), (*a.lerp(b, .5), 12.4), (*b, 11.6)], COAT, 8)
        m.part(f'fore_{n}')
        m.tube([(*b, 11.6), (*b.lerp(c, .5), 11.8), (*b.lerp(c, .86), 12.6)], COAT, 8)
        m.tube([(*b.lerp(c, .7), 14), (*b.lerp(c, .9), 14.4)], COAT_LT, 8)
        m.tube([(*b.lerp(c, .88), 10), (*c, 9.6)], SHIRT, 6)
    m.part('hand_l')  # OUT! A big bony fist and one long finger
    x, y, z = 66, 74, 21
    m.tube([(68, 88, 20, 7.4), (x, y + 2, z, 9)], SKIN, 8)
    m.ball((x, y, z), (14, 13, 11), SKIN, 8, 5)
    m.tube([(x - 6, y - 7, z + 3, 6.2), (x - 7, y - 22, z + 4, 5.8), (x - 5, y - 38, z + 3, 5.2)], SKIN, 7)
    m.ball((x - 5, y - 40, z + 7), (3.6, 4.4, 2.6), '#fff0e4', 6, 3)
    m.tube([(x - 12, y - 21.5, z + 7, 1.2), (x - 2, y - 21.5, z + 8, 1.2)], SKIN_DK, 3)
    for k in range(3):
        m.ball((x + 1 + k * 5.6, y - 7 + k * 2.4, z + 8), (4.6, 7.4, 6), SKIN if k % 2 else SKIN_DK, 6, 3)
    m.tube([(x - 11, y + 5, z + 7, 5), (x - 2, y + 4, z + 13, 4.6), (x + 7, y + 1, z + 13, 4.2)], SKIN, 6)
    m.part('hand_r')
    m.tube([(174, 154, 14, 7.2), (174, 164, 15, 8)], SKIN, 7)
    m.ball((174, 167, 16), (11, 11, 9), SKIN, 7, 4)
    for k in range(4):
        m.tube([(167 + k * 4.8, 172, 19, 4), (165 + k * 5.4, 184, 23, 3.7), (167 + k * 4.8, 193 - abs(k - 1.5) * 2, 27, 3.1)], SKIN if k % 2 else SKIN_DK, 4)
    m.tube([(166, 163, 20, 4.4), (160, 172, 26, 3.8)], SKIN, 5)


def head(m):
    m.part('head')
    skull = m.egg((CX, 48, 6), (28, 31, 28), SKIN, 13, 8)
    m.ball((CX, 46, -4), (29.5, 25, 24), HAIR, 8, 4)
    # Gaunt: high cheekbones, hollows under them.
    for s in (-1, 1):
        X = lambda d: CX + s * d
        m.ball((X(18), 56, 21), (9, 6.4, 8), SKIN, 7, 3)
        m.ball((X(17), 67, 17), (6, 8, 7), SKIN_DK, 6, 3)
        m.ball((X(30), 52, 2), (5.4, 10, 7), SKIN_DK, 6, 4)
        m.tube([(X(27), 34, 12, 3.4), (X(28), 46, 13, 3), (X(27), 55, 13, 1.2)], HAIR, 5)
    m.tube(spline([(CX, 44, 32, 4.4), (CX, 53, 42, 5.4), (CX, 60, 45, 6.6), (CX, 63.5, 39, 4)], 4), SKIN, 7)  # a hook of a nose
    m.ball((CX, 74, 17), (15.5, 17, 14.5), MOUTH, 9, 5)  # the roar behind his jaw
    m.ball((CX, 84, 24), (8, 4, 7), '#c4545c', 6, 3)
    m.ball((CX, 65, 22), (14, 4.6, 13.5), SKIN, 9, 4)  # his long upper lip
    for k in range(4):
        x = CX - 9 + k * 6
        m.box((x, 69.5, 31.4 - abs(k - 1.5) * 1.8), (5.4, 6, 3), TOOTH, 0, (0, (k - 1.5) * 12, 0))
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: CX + s * d
        p = skull.front(X(12.5), 44.5, -1.5)
        m.ball((p[0], p[1] + 0.8, p[2] - 0.6), (12, 10.4, 5), SOCKET, 8, 3)
        m.ball((p[0], p[1] + 0.4, p[2] + 1.4), (9.4, 7.4, 4.6), '#fffdf6', 8, 4)
        m.ball((p[0] - s * 2, p[1] + 1.6, p[2] + 5.4), (3.3, 4, 1.8), INK, 6, 3)
        # Brows like two broken stumps.
        m.tube([(*skull.front(X(1.5), 43, 5), 3.2), (*skull.front(X(11), 36.5, 6.6), 4.4), (*skull.front(X(25), 29, 3), 2.8)], '#4b4656', 6)
        m.lie(skull, [(X(8), 62, 2), (X(13), 66, 1.6), (X(15), 73, 1)], SKIN_DK, 1.4, 4, 0.6)
    m.part('jaw')
    chin = m.egg((CX, 76, 13), (18.5, 13.4, 23.5), SKIN, 12, 6)
    m.ball((CX, 84.5, 27), (8, 6, 8.5), SKIN, 7, 3)
    # A thin crooked sneer.
    m.lie(chin, [(CX - 13, 71.5), (CX - 6, 73), (CX + 3, 72.4), (CX + 10, 70), (CX + 14, 67.6)], '#7c3340', 1.9)
    for k in range(4):
        m.box((CX - 7.5 + k * 5, 65.6, 26 - abs(k - 1.5) * 1.6), (4.4, 6, 3), TOOTH, 0)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: CX + s * d
        m.spiral_eye(skull, X(12.5), 45, 9.6, BACK)
        m.tube([(*skull.front(X(3), 31.5, 3 - BACK), 2.4), (*skull.front(X(13), 33, 4 - BACK), 3.6), (*skull.front(X(23), 39, 2 - BACK), 2.4)], '#4b4656', 5)


def hat(m):
    m.part('hat')
    # A panama: the brim tipped up at the front so his glare is never lost under it.
    rows = []
    for r, y in ((20, 26), (38, 25.5), (51, 28), (52, 31), (38, 30), (20, 30)):
        rows.append([(CX + math.sin(a) * r, y - 5.5 * math.cos(a) * (r / 52) ** 2 + 2.6 * math.cos(2 * a) * (r / 52), 4 + math.cos(a) * r * 0.86) for a in (2 * math.pi * j / 18 for j in range(16))])
    m.rings(rows, lambda i, j: COAT_DK if i in (3, 4) else COAT_LT)
    m.lathe(CX, [(1, 0), (0.5, 9), (3, 19), (9, 23.5), (18, 26), (29, 29), (30, 0)], COAT_LT, 12, 3, 0.94)
    m.lathe(CX, [(16, 25), (17, 27.6), (26, 30.2), (27, 28)], BLACK, 12, 3, 0.94)
    m.tube([(CX, 2.4, 17, 2.6), (CX, 1.2, 4, 3.4), (CX, 2.4, -9, 2.6)], COAT_DK, 5, 0.5)
    m.box((CX - 27, 21, 14), (7, 10, 6), CLUB, 0, (0, -58, 0))


def build():
    m = BossModel('howzat_rig')
    legs(m)
    coat(m)
    arms(m)
    head(m)
    hat(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(8, 0, 0, 0, 0, -2.2))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 68 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.8, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.8, 0), shin_r=(2 * a, 0, 0))


def flare(k, twist=0.0):
    """The coat's skirt blown out `k` degrees all round."""
    return dict(skirt_l=(-k * 0.5, k, twist), skirt_r=(-k * 0.5, -k, twist), skirt_b=(k, 0, twist))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # Heels together, he leans down his nose at you and tolls the finger: out, out, out.
        return over(squat(5 + f(2 * p, 3), f(p, 2)), flare(3 + f(2 * p, 3), f(p, 3)), dict(
            chest=(3 + f(2 * p, 2.4), f(p, -4), f(p, 8, .1)), head=(4 + f(2 * p, 3, .2), f(p, 7, -.05), f(p, -12, .1)), hat=(f(2 * p, 2, .1), f(p, 2), 0),
            tie=(f(2 * p, 6), f(p, 6, .2), 0), arm_l=(f(p, 4), 10 + f(2 * p, 6), 0), fore_l=(-8 + f(2 * p, 12, -.1), -4 + f(2 * p, 5), 0), hand_l=(f(2 * p, 14, -.2), f(p, 5), 0),
            arm_r=(f(p, 6), -4 + f(2 * p, 3, .3), 0), fore_r=(-10 + f(p, 6), 0, 0), hand_r=(f(2 * p, 9), 0, 0)))

    def gloat(p):
        # He hops from foot to foot as the old umpires did, both arms going up and down for a six.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(14 - 11 * q, f(p, 4)), flare(8 + 20 * q), dict(
            hips=(0, 0, 0, 0, 0, 4 * q), thigh_l=(-34 * max(0.0, h), 0, 0), shin_l=(48 * max(0.0, h), 0, 0), thigh_r=(-34 * max(0.0, -h), 0, 0), shin_r=(48 * max(0.0, -h), 0, 0),
            chest=(-6 + 10 * q, f(p, -8), 0), head=(-10 + 12 * q, f(p, 12, .05), 0), hat=(0, f(p, -8, .1), 0, 0, 0, 3.6 * q), jaw=(9 * q, 0, 0, 0, 0, -3.8 * q), tie=(-26 * q, 0, 0),
            arm_l=(0, 40 + 34 * q, 0), fore_l=(0, -60 - 30 * q, 0), hand_l=(f(2 * p, 14), 0, 0), arm_r=(0, -60 - 50 * q, 0), fore_r=(0, -50 + 20 * q, 0), hand_r=(0, f(2 * p, 16), 0)))
    # HOWZAAAT! Back on his heels, both arms to the sky, jaw on his chest.
    roar = dict(
        hips=(0, 0, 0, 0, 3, -5), chest=(-20, -8, 10), head=(-6, 8, -8), hat=(-14, 0, 0, 0, 1, 1), jaw=(14, 0, 0, 0, -0.4, -4.6), tie=(-58, 24, 0),
        arm_l=(0, 92, 0), fore_l=(0, -112, 0), hand_l=(-4, 4, 0), arm_r=(0, -118, 0), fore_r=(0, -22, 0), hand_r=(0, -14, 0),
        thigh_l=(-24, 24, 0), shin_l=(30, -10, 0), thigh_r=(6, -26, 0), shin_r=(26, 10, 0), skirt_l=(-14, 40, 0), skirt_r=(-14, -40, 0), skirt_b=(34, 0, 0))
    shake = lambda k: over(roar, dict(head=(0, -4 * k, 0), jaw=(3 * k, 0, 0), hat=(0, 5 * k, 0), arm_l=(0, 4 * k, 0), hand_l=(0, 9 * k, 0), arm_r=(0, 4 * k, 0), hand_r=(0, -14 * k, 0),
                                      tie=(0, 14 * k, 0), skirt_l=(0, 7 * k, 0), skirt_r=(0, 7 * k, 0), skirt_b=(7 * k, 0, 0)))
    gather = over(squat(30), flare(12), dict(chest=(26, 0, 0), head=(-10, 0, 0), hat=(8, 0, 0), arm_l=(30, -4, 0), fore_l=(-20, -40, 0), arm_r=(40, -6, 0), fore_r=(-40, 0, 0), tie=(-20, 0, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # He bowls it: a stride, and the right arm comes over like a windmill.
    over_top = dict(
        hips=(0, 0, 8, 0, -4, 0), chest=(-6, 4, -14), head=(6, -4, 10), hat=(-16, 0, 0, 0, 1, 3), jaw=(10, 0, 0, 0, 0, -4), tie=(-40, 0, 0),
        arm_l=(-60, 40, 0), fore_l=(0, -60, 0), arm_r=(-160, -8, 0), fore_r=(0, 0, 0), hand_r=(-20, 0, 0),
        thigh_l=(-50, 8, 0), shin_l=(14, 0, 0), thigh_r=(30, -6, 0), shin_r=(20, 0, 0), skirt_l=(-44, 14, 0), skirt_r=(-6, -20, 0), skirt_b=(30, 0, 0))
    bowl = dict(
        hips=(0, 0, 14, 0, -9, -6), chest=(38, 6, 26), head=(-26, -4, -18), hat=(-8, 0, 0, 0, 0, 2), jaw=(8, 0, 0, 0, 0, -3), tie=(-60, 10, 0),
        arm_l=(50, 30, 0), fore_l=(10, -50, 0), arm_r=(-70, 16, 0), fore_r=(-6, 0, 0), hand_r=(24, 0, 0),
        thigh_l=(-46, 6, 0), shin_l=(50, 0, 0), thigh_r=(44, -6, 0), shin_r=(26, 0, 0), skirt_l=(-36, 10, 0), skirt_r=(-8, -12, 0), skirt_b=(48, 0, 0))
    after = over(squat(16), flare(8), dict(chest=(14, 0, 8), head=(-6, 0, -4), arm_r=(-14, 8, 0), arm_l=(10, 0, 0), tie=(-10, 0, 0)))
    throw = once(15, [(0, shake(0)), (3, over_top), (5, bowl), (7, over(bowl, dict(chest=(5, 0, 4), arm_r=(20, 6, 0)))), (11, after), (15, {})])
    knock = over(DAZE, flare(24), dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-22, -8, 14), head=(-16, 10, 12), hat=(-8, 26, 0, 3, 0, 14), tie=(-70, 20, 0), jaw=(8, 0, 0, 0, 0, -3), arm_l=(10, 70, 0), fore_l=(0, -80, 0), arm_r=(10, -80, 0), fore_r=(0, -40, 0),
        hand_l=(-20, 0, 0), hand_r=(-20, 0, 0), thigh_l=(-28, 10, 0), shin_l=(20, 0, 0), thigh_r=(-8, -12, 0), shin_r=(8, 0, 0)))
    limp = dict(arm_l=(-6, -14, 0), fore_l=(0, -152, 0), hand_l=(16, 8, 0), arm_r=(-10, 6, 0), fore_r=(0, 0, 0), hand_r=(12, 0, 0))
    buckle = over(DAZE, squat(24), flare(10), dict(chest=(18, 6, -8), head=(4, -10, -6), hat=(-6, -8, 0), arm_l=(16, 0, 0), fore_l=(0, -60, 0), arm_r=(16, 0, 0), tie=(-24, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, squat(8), dict(head=(-4, 5, 0)))), (12, DAZE)])

    def dizzy(p):
        # Soaked: folded in the middle, arms dangling to his knees, hat sliding.
        return over(DAZE, limp, squat(16 + f(2 * p, 6), f(p, 4)), flare(-3 + f(p, 3), f(p, 6)), dict(
            chest=(22 + f(p, 5, .25), f(p, 10), f(p, 6)), head=(-14 + f(p, 7, .3), f(p, 15, .1), f(p, 13, .2)), hat=(4, 9 + f(p, 8, -.1), 0),
            arm_l=(-14 + f(p, 12, .2), f(p, 6), 0), arm_r=(-14 + f(p, 12, .7), f(p, 6), 0), tie=(-20 + f(p, 10), f(p, 12), 0), jaw=(f(2 * p, 3), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-8, 0, 0, 0, 3, -24 + up), thigh_l=(-72 + k, 26, 0), shin_l=(6 - k, 0, 0), thigh_r=(-68 + k, -26, 0), shin_r=(4, 0, 0),
        skirt_l=(-58 + k, 24, 0), skirt_r=(-58 + k, -24, 0), skirt_b=(44, 0, 0), chest=(20 + k, 6, 0), head=(-8 + k, 10, 8), hat=(2 + k, 13, 0),
        arm_l=(-20, 8, 0), fore_l=(-10, -140, 0), arm_r=(-20, -12, 0), fore_r=(-16, 0, 0), tie=(-24, 8, 0)))
    reel = over(DAZE, flare(18), dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -16, 22), head=(-10, -12, 0), hat=(-10, -18, 0, 0, 0, 5), arm_l=(0, 60, 0), fore_l=(0, -70, 0), arm_r=(0, -96, 0), fore_r=(0, -40, 0),
                                      tie=(-40, -20, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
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
    ends(build, BONES, clips(), 'howzat_rig')
