"""Ringmaster Grimm, the Funfair's villain: a long thin showman with a brass megaphone (docs/BOSS3D_B_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/grimm_idle.webp). Run: blender -b --python grimm_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT, VEST = '#cf3a35', '#96272f', '#e35a4c', '#a52a33'
BRASS, BRASS_DK, BRASS_LT = '#dfae4a~gold', '#a5782b~gold', '#f0cf7c~gold'
SKIN, SKIN_DK, HAIR = '#f0bd97', '#d99a78', '#3a2622'
CLOTH, PIN, SHOE, TOE = '#40353b', '#6a585d', '#6b4630~leather', '#a9744c~leather'
BLACK, SHIRT = '#33303c', '#f6efdc'
#: How far the beaten face waits inside the skull, px.
BACK = 19
PALM = (193, 104, 24)
#: The megaphone's line: out to the picture's right, up a little and round to the eye.
CONE = Vector((0.84, -0.2, 0.5)).normalized()
BONES = {
    'hips': ((128, 160, 0), (128, 150, 0), None),
    'chest': ((128, 154, 0), (128, 110, 0), 'hips'),
    'head': ((128, 100, 2), (128, 60, 2), 'chest'),
    'hat': ((128, 56, 0), (128, 10, 0), 'head'),
    'ok': ((128, 70, 12), (128, 60, 12), 'head'),
    'jaw': ((128, 80, 0), (128, 98, 14), 'head'),
    'daze': ((128, 70, 0), (128, 60, 0), 'head'),
    'stache_l': ((126, 83, 24), (96, 78, 20), 'head'),
    'stache_r': ((130, 83, 24), (160, 78, 20), 'head'),
    'arm_l': ((104, 107, 0), (80, 131, 4), 'chest'),
    'fore_l': ((80, 131, 4), (68, 109, 18), 'arm_l'),
    'arm_r': ((152, 107, 0), (177, 131, 4), 'chest'),
    'fore_r': ((177, 131, 4), (188, 114, 20), 'arm_r'),
    'mega': (PALM, (PALM[0], PALM[1] - 14, PALM[2]), 'fore_r'),
    'thigh_l': ((118, 160, 0), (111, 197, 3), 'hips'),
    'shin_l': ((111, 197, 3), (106, 228, 0), 'thigh_l'),
    'thigh_r': ((138, 160, 0), (145, 197, 3), 'hips'),
    'shin_r': ((145, 197, 3), (150, 228, 0), 'thigh_r'),
    'tail_l': ((116, 152, -8), (104, 206, -16), 'hips'),
    'tail_r': ((140, 152, -8), (152, 206, -16), 'hips'),
}


def legs(m):
    pin = lambda i, j: PIN if j % 4 == 0 else CLOTH
    m.part('hips')
    m.lathe(128, [(146, 16), (156, 19), (168, 17), (174, 9)], pin, 12, 0, 0.78)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 11.5), (*((a + b) / 2 for a, b in zip(hip, knee)), 10.6), (*knee, 9)], pin, 8)
        m.part(f'shin_{n}')
        m.tube([(*knee, 9), (*((a + b) / 2 for a, b in zip(knee, foot)), 8.2), (*foot, 8.6)], pin, 8)
        x, y, z = foot
        # A shoe whose toe curls right over.
        m.tube([(x, y + 7, z - 8, 7), (x + s * 3, y + 7.5, z + 6, 8), (x + s * 8, y + 8.5, z + 20, 6.4), (x + s * 13, y + 7, z + 31, 4.6)], SHOE, 7)
        m.tube([(x + s * 13, y + 7, z + 31, 4.6), (x + s * 17, y + 0, z + 37, 3.8), (x + s * 17, y - 7, z + 34, 3.2), (x + s * 13.5, y - 6, z + 30, 2.4)], TOE, 5)
        # The coat's tail, pointed, with its dark lining toward the eye.
        m.part(f'tail_{n}')
        X = lambda d: 128 + s * d
        m.plate([(X(2), 150, -7), (X(21), 148, -4), (X(25), 176, -10), (X(30), 206, -16), (X(12), 188, -14), (X(3), 170, -11)], 5, lambda q: COAT_DK if q[2] > 0.3 else COAT, 0)


def coat(m):
    m.part('chest')
    body = Face(m.lathe(128, [(98, 9), (102, 20), (108, 26), (120, 25), (136, 20), (148, 19), (158, 23)], COAT, 14, 0, 0.72))
    # Shirt, waistcoat with its gold frogs, and the open lapels edged in gold.
    m.decal(body, [(117, 102, 112), (122, 101, 126), (128, 101, 134), (134, 101, 126), (139, 102, 112)], SHIRT, 1.2, 3)
    m.decal(body, [(115, 118, 155), (121.5, 124, 158), (128, 133, 154), (134.5, 124, 158), (141, 118, 155)], VEST, 1.0, 2)
    for y in (137, 144, 151):
        a, b = body.front(120, y - 1, 2.4), body.front(136, y - 1, 2.4)
        m.tube([(*a, 1.3), (128, y, body.front(128, y, 2.4)[2], 1.6), (*b, 1.3)], BRASS, 4)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        edge = [(X(8), 100), (X(16), 108), (X(14), 122), (X(8.5), 133), (X(12), 150), (X(16), 158)]
        m.tube([(*body.front(x, y, 1.6), 1.9) for x, y in edge], BRASS, 4)
        # The high collar's two points.
        m.plate([(X(5), 102, 14), (X(20), 105, 9), (X(29), 82, 4), (X(17), 90, 13)][::s], 4.5, COAT_LT, 0)
        m.tube([(X(20), 105, 10, 1.4), (X(29), 82, 5, 1.6), (X(17), 90, 14, 1.4), (X(5), 102, 15, 1.4)], BRASS, 3)
        # Epaulettes with their fringe.
        m.ball((X(27), 102, 0), (13.5, 5, 11.5), BRASS, 8, 3)
        for k in range(5):
            a = math.radians(-60 + k * 38)
            x, z = X(27) + s * math.cos(a) * 12, math.sin(a) * 10.5
            m.tube([(x, 103, z, 2.6), (x + s * math.cos(a) * 3, 113, z + math.sin(a) * 2, 2)], BRASS_LT if k % 2 else BRASS_DK, 3)
    m.tube([(128, 104, 0, 9), (128, 92, 3, 9)], SKIN_DK, 7)


def arms(m):
    for n, palm in (('l', (69, 97, 24)), ('r', PALM)):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.tube([(*a, 11), (*((p + q) / 2 for p, q in zip(a, b)), 9.8), (*b, 8.6)], COAT, 8)
        m.part(f'fore_{n}')
        d = (Vector(c) - Vector(b)).normalized()
        cuff = Vector(c) - d * 4
        m.tube([(*b, 8.6), (*(cuff - d * 5), 8), (*cuff, 8.4)], COAT, 8)
        m.tube([(*(cuff - d * 4), 10), (*(cuff + d * 2.5), 10.6)], COAT_LT, 8)
        ring = Vector((d.y, -d.x, 0)).normalized()
        deep = d.cross(ring)
        m.tube([(*(cuff + d * 4 + (ring * math.cos(t) + deep * math.sin(t)) * 10), 1.4) for t in (2 * math.pi * j / 8 for j in range(8))], BRASS, 3, 1, True)
        if n == 'l':
            m.glove(tuple(c), palm, (-30, -6, 18, 44), -72, 0.92, 5, 1, 15)
        else:  # a fist round the megaphone's grip
            m.ball(palm, (8.6, 8.6, 8), GLOVE, 7, 4)
            for k in range(4):
                m.tube([(PALM[0] - 6 + k * 0.6, PALM[1] - 6 + k * 4.4, PALM[2] + 5, 2.7), (PALM[0] + 4 + k * 0.6, PALM[1] - 7 + k * 4.4, PALM[2] + 7.5, 2.7)], GLOVE, 4)


def megaphone(m):
    m.part('mega')
    o = Vector(PALM) + Vector((0, -17, 0)) - CONE * 34
    rows = [(0, 0), (0, 8), (4, 8.4), (7, 5), (13, 7.2), (30, 9.4), (31, 10.6), (34, 10.6), (50, 14), (61, 19.5), (67, 24.5), (70, 23.5), (58, 13), (46, 0)]
    m.turned(o, CONE, rows, lambda i, j: BRASS_DK if i in (3, 5, 6) or i >= 12 else (BRASS_LT if i in (10, 11) else BRASS), 11)
    # Its horn within, and the grip under it.
    m.turned(o + CONE * 46, CONE, [(0, 0), (0, 6), (13, 6.6), (15, 0)], BRASS, 6)
    a, b = o + CONE * 24 + Vector((0, 8, 0)), o + CONE * 44 + Vector((0, 11, 0))
    m.tube([(*a, 2.4), (*(a + Vector((0, 16, 0))), 2.4), (*(b + Vector((0, 13, 0))), 2.4), (*b, 2.4)], BRASS, 5)


def head(m):
    m.part('head')
    skull = m.egg((128, 74, 2), (20.5, 28, 21), SKIN, 14, 8)
    # Hair at the back and down his sideburns, big ears, a long hooked nose.
    m.ball((128, 66, -4), (22, 20, 19), HAIR, 10, 5)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(20), 60, 7, 3.6), (X(20), 72, 7, 3.4), (X(18.6), 80, 8, 1.6)], HAIR, 5)
        m.ball((X(22.5), 73, 0), (4, 7, 5), SKIN_DK, 6, 3)
        m.tube([(*skull.front(X(14), 79, 0.2), 1.2), (*skull.front(X(11), 86, 0.2), 1.2)], SKIN_DK, 4)
    m.tube([(128, 63, 20, 2.6), (128, 71, 27, 4), (128.4, 78, 32, 4.8), (128.6, 81, 30, 3)], '#eaa988', 7)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(9.2), 67.5, -1.4)
        m.ball(p, (6.2, 5, 3.4), '#ffd84f', 9, 4)
        m.ball((p[0] - s * 0.8, p[1] + 0.4, p[2] + 2.9), (2, 2.5, 1.2), INK, 6, 3)
        m.tube([(*skull.front(X(2.5), 65.5, 2.6), 2), (*skull.front(X(9), 60, 3.4), 3.1), (*skull.front(X(16.5), 55.5, 2.4), 2.2)], HAIR, 5)
    top = lambda x: 85.5 - 1.5 * abs((x - 128) / 13) ** 2
    low = lambda x: 98 - 12 * abs((x - 128) / 13.5) ** 2.4
    xs = [128 + (i - 4) / 4 * 13 for i in range(9)]
    m.decal(skull, [(x, top(x), max(top(x), low(x))) for x in xs], MOUTH, 1.2, 3)
    m.decal(skull, [(x, top(x) + 0.2, top(x) + 5.2 - 2.6 * abs((x - 128) / 13) ** 2) for x in xs], TOOTH, 2.0, 1)
    for x in xs[1:-1:2]:
        m.strip(skull.front(x, top(x) + 0.4, 2.1), skull.front(x, top(x) + 4.6, 2.1), 0.7, '#b7a98a')
    # The long chin drops with the lower teeth.
    m.part('jaw')
    chin = m.egg((128, 95, 6), (13, 13, 16), SKIN, 10, 6)
    m.decal(chin, [(x, 89.6 + 0.8 * abs((x - 128) / 9) ** 2, 94.6 - 2 * abs((x - 128) / 9) ** 2) for x in (119, 122, 125, 128, 131, 134, 137)], TOOTH, 1.2, 1)
    m.tube([(*chin.front(128 + d, 95.6 - abs(d) * 0.16, 0.6), 1.3) for d in (-10, -5, 0, 5, 10)], '#b5574c', 4)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(9), 68, 6.6, BACK)
        m.tube([(*skull.front(X(3), 57, 2 - BACK), 1.5), (*skull.front(X(10), 59, 2.4 - BACK), 2.4), (*skull.front(X(16.5), 63.5, 1.6 - BACK), 1.5)], HAIR, 5)
    m.tube([(*skull.front(128 + d, y, 0.8 - BACK), 2) for d, y in ((-8, 95), (-4, 91.5), (0, 90.5), (4, 91.5), (8, 95))], '#8e3a3a', 5)
    # The moustache: two waxed halves that lift and droop on their own.
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'stache_{n}')
        m.tube(spline([(X(0), 83, 25, 2.8), (X(9), 82.5, 25, 4.4), (X(20), 85, 21, 3.4), (X(31), 83, 19, 2.5), (X(38), 75, 18, 2), (X(34), 68.5, 18, 1.7), (X(29.5), 72, 18, 1.4)], 10), HAIR, 5)


def hat(m):
    m.part('hat')
    band = lambda i, j: COAT_LT if i >= 5 else (COAT if j % 2 else BLACK)
    m.lathe(128, [(4, 0), (5, 24), (8, 25.5), (22, 22), (36, 20), (43, 19.8), (54, 20.4)], lambda i, j: BLACK if i == 0 else band(i, j), 14, 0, 0.96)
    n = 14
    def brim(r, y, up):
        return [(128 + math.sin(a) * r, y - up * abs(math.sin(a)) ** 3, math.cos(a) * r * 0.94) for a in (2 * math.pi * j / n for j in range(n))]
    m.rings([brim(17, 53, 0), brim(27, 53, 2), brim(35, 53, 9), brim(37, 55.5, 9), brim(35, 57.5, 8), brim(26, 57, 1), brim(17, 57, 0)], BLACK)


def build():
    m = BossModel('grimm_rig')
    legs(m)
    coat(m)
    arms(m)
    megaphone(m)
    head(m)
    hat(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), stache_l=(0, -34, 0), stache_r=(0, 34, 0), jaw=(-6, 0, 0, 0, 0, 1))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 72 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.6, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    # At ease: the megaphone lowered to his side, the other hand at his moustache.
    ease = dict(arm_r=(0, 34, 0), fore_r=(0, 24, 0), mega=(0, -30, 0), arm_l=(10, 26, 0), fore_l=(6, 46, 0))

    def idle(p):
        # He sways from foot to foot, twirls his moustache and looks down his nose.
        return over(ease, squat(5 + f(2 * p, 3), f(p, 3.2)), dict(
            chest=(f(2 * p, 2), f(p, -4), f(p, 8, .1)), head=(-4 + f(2 * p, 3, .2), f(p, 8, -.05), f(p, -14, .1)), hat=(0, f(p, -4, .2), 0),
            jaw=(max(0.0, f(2 * p, 5)), 0, 0), fore_l=(f(4 * p, 6), f(4 * p, 6, .25), 0), stache_l=(0, 6 + f(4 * p, 9), 0), stache_r=(0, f(2 * p, -7), 0),
            arm_r=(f(p, 5), f(p, 5, .2), 0), mega=(0, f(2 * p, 7), 0), tail_l=(f(p, 5, .1), f(p, 9, -.15), 0), tail_r=(f(p, 5, .3), f(p, 9, -.2), 0)))

    def gloat(p):
        # He roars with laughter: megaphone pumped at the sky, slapping his knee, hopping from foot to foot.
        q = abs(math.sin(p * 4 * math.pi))
        h = f(p, 1)
        return over(squat(16 - 13 * q, f(p, 5)), dict(
            hips=(0, 0, 0, 0, 0, 4 * q), thigh_l=(-34 * max(0.0, h), 0, 0), shin_l=(44 * max(0.0, h), 0, 0), thigh_r=(-34 * max(0.0, -h), 0, 0), shin_r=(44 * max(0.0, -h), 0, 0),
            chest=(-6 + 10 * q, f(p, -8), 0), head=(-10 + 12 * q, f(p, 14, .05), 0), hat=(0, f(p, -8, .1), 0, 0, 0, 3 * q), jaw=(5 + 17 * q, 0, 0),
            stache_l=(0, 26 * q, 0), stache_r=(0, -26 * q, 0), arm_l=(20, 24 - 34 * q, 0), fore_l=(20, 30, 0),
            arm_r=(0, -52 - 16 * q, 0), fore_r=(0, 6, 0), mega=(0, 14 * q, 0), tail_l=(-10 * q, 12 * q, 0), tail_r=(-10 * q, -12 * q, 0)))
    wide = dict(thigh_l=(0, 20, 0), shin_l=(0, 4, 0), thigh_r=(-10, -24, 0), shin_r=(14, 14, 0), hips=(0, 0, 0, -1, 0, -3.4))
    cocked = over(wide, dict(
        chest=(-4, -12, 16), head=(2, 12, -8), jaw=(24, 0, 0), hat=(-8, 0, 0), stache_l=(0, 18, 0), stache_r=(0, -18, 0),
        arm_l=(0, 82, 0), fore_l=(0, -72, 0), arm_r=(10, -14, -20), fore_r=(0, -4, 0), mega=(0, 4, 0), tail_l=(14, 16, 0), tail_r=(14, 6, 0)))
    shake = lambda k: over(cocked, dict(arm_l=(0, 4 * k, 0), head=(0, -2.5 * k, 0), mega=(0, 5 * k, 0), hat=(0, 3 * k, 0), stache_l=(0, 9 * k, 0), stache_r=(0, 9 * k, 0), jaw=(3 * k, 0, 0)))
    gather = over(squat(32), dict(chest=(9, 6, -10), head=(-9, -6, 0), arm_l=(30, -6, 0), fore_l=(20, 20, 0), arm_r=(20, 20, 0), hat=(6, 0, 0), tail_l=(-16, 0, 0), tail_r=(-16, 0, 0)))
    attack = once(24, [(0, ease), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    fling = over(dict(hips=(0, 0, 0, 3, -7, -5), thigh_l=(36, 6, 0), shin_l=(8, 0, 0), thigh_r=(-40, -8, 0), shin_r=(36, 0, 0)), dict(
        chest=(17, 12, -30), head=(-19, -8, 16), jaw=(18, 0, 0), hat=(-14, 0, 0, 0, 0, 2), stache_l=(-20, 10, 0), stache_r=(-20, -10, 0),
        arm_l=(-62, -22, 0), fore_l=(128, -8, 0), arm_r=(-24, 8, 0), fore_r=(0, 20, 0), mega=(0, -20, 0), tail_l=(-44, 0, 0), tail_r=(-44, 0, 0)))
    after = over(ease, squat(12), dict(chest=(8, 0, -8), head=(-2, 0, 0), arm_l=(26, -8, 0), jaw=(6, 0, 0), tail_l=(-12, 0, 0), tail_r=(-12, 0, 0), hat=(5, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(3, 0, 0)))), (10, after), (15, ease)])
    knock = over(DAZE, dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-20, -8, 12), head=(-12, 10, 10), hat=(-6, 26, 0, 3, 0, 13), arm_l=(10, 58, 0), fore_l=(0, -30, 0), arm_r=(10, -44, 0), fore_r=(0, 20, 0), mega=(0, 34, 0),
        thigh_l=(-24, 8, 0), shin_l=(18, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), tail_l=(-34, 0, 0), tail_r=(-34, 0, 0), stache_l=(-10, 50, 0), stache_r=(-10, -50, 0)))
    buckle = over(DAZE, squat(22), dict(chest=(9, 6, -6), head=(0, -10, -6), hat=(-6, -8, 0), arm_l=(20, -10, 0), arm_r=(20, 26, 0), mega=(0, 20, 0), stache_l=(0, -12, 0), stache_r=(0, 12, 0)))
    hit = once(12, [(0, over(DAZE, ease)), (2, knock), (6, buckle), (9, over(DAZE, ease, squat(8), dict(head=(-4, 5, 0)))), (12, over(DAZE, ease))])

    limp = dict(arm_l=(10, -22, 0), fore_l=(20, -112, 0), arm_r=(10, 24, 0), fore_r=(16, 84, 0), mega=(0, 10, 0))

    def dizzy(p):
        # Soaked through: knees going, head rolling, the megaphone hanging from his hand.
        return over(DAZE, limp, squat(17 + f(2 * p, 6), f(p, 5)), dict(
            chest=(12 + f(p, 6, .25), f(p, 10), f(p, 6)), head=(-6 + f(p, 7, .3), f(p, 15, .1), f(p, 14, .2)), hat=(-4, 8 + f(p, 9, -.1), 0),
            arm_l=(f(p, 12, .2), f(p, 8), 0), arm_r=(f(p, 12, .7), f(p, 8), 0), mega=(0, f(p, 16, .1), 0), stache_l=(0, f(p, 7), 0), stache_r=(0, f(p, 7), 0), tail_l=(-8, f(p, 8, -.1), 0), tail_r=(-8, f(p, 8, -.1), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-6, 0, 0, 2, 3, -25 + up), thigh_l=(-72 + k, 22, 0), shin_l=(8 - k, 0, 0), thigh_r=(-66 + k, -26, 0), shin_r=(4, 0, 0),
        chest=(16 + k, 7, 0), head=(-8 + k, 11, 8), hat=(-4 + k, 11, 0, 0, 0, 0), arm_l=(14, 4, 0), fore_l=(10, -106, 0), arm_r=(14, 12, 0), fore_r=(12, 84, 0), mega=(0, -84, 0), tail_l=(-36, 20, 0), tail_r=(-36, -20, 0), stache_l=(0, -14, 0), stache_r=(0, 14, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -3), chest=(-14, -16, 20), head=(-10, -14, 0), hat=(-10, -18, 0, 0, 0, 3), arm_l=(0, 40, 0), arm_r=(0, -50, 0), mega=(0, 40, 0),
                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), tail_l=(-20, 0, 0), tail_r=(-20, 0, 0)))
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
    ends(build, BONES, clips(), 'grimm_rig')
