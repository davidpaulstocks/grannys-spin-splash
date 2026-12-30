"""Sir Gutterball, the Bowling Alley's villain: a black marbled ball in a rust waistcoat, all fists and bowling shoes
(docs/WORLD_BOWLING_2026-12-30.md). Drawn over his painting (public/sprites/visitors/gutter_*.webp).
Run: BLENDER=... node build-boss-b.mjs gutter_rig"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

BALL, BALL_DK, VEIN, SHEEN = '#434e80', '#2f3966', '#6a78b4', '#94a2dc'
SKIN, SKIN_DK, SKIN_LT = '#3a446c', '#262d4a', '#5a68a0'
VEST, VEST_DK, VEST_LT, SHIRT, BUTTON = '#c9493c', '#8f2e2e', '#e2695a', '#f1e2bd', '#c79a4a~gold'
SHOE_R, SHOE_C, SOLE, LACE = '#cb473b', '#f4e8cc', '#b48a55', '#fff6e2'
HOLE, EMBER, PLASTER = '#14141f', '#ffb13d', '#e7b98a'
C, R = (126, 95, 0), (82, 83, 80)
#: How far a face that is not being worn waits inside the ball, px.
BACK = 34
BONES = {
    'hips': ((126, 172, 0), (126, 160, 0), None),
    'ball': ((126, 150, 0), (126, 60, 0), 'hips'),
    'ok': ((126, 76, 60), (126, 60, 60), 'ball'),
    'smirk': ((126, 104, 60), (126, 92, 60), 'ball'),
    'roar': ((126, 104, 60), (126, 92, 60), 'ball'),
    'daze': ((126, 76, 60), (126, 60, 60), 'ball'),
    'crack': ((150, 34, 30), (150, 20, 30), 'ball'),
    'tie': ((126, 146, 66), (126, 156, 70), 'ball'),
}
for s, n in ((-1, 'l'), (1, 'r')):
    X = lambda d, s=s: 126 + s * d
    BONES |= {
        f'arm_{n}': ((X(72), 112, 18), (X(98), 134, 30), 'ball'),
        f'fore_{n}': ((X(98), 134, 30), (X(92), 164, 46), f'arm_{n}'),
        f'hand_{n}': ((X(92), 164, 46), (X(91), 180, 50), f'fore_{n}'),
        f'thigh_{n}': ((X(25), 168, 0), (X(29), 194, 5), 'hips'),
        f'shin_{n}': ((X(29), 194, 5), (X(30), 219, 0), f'thigh_{n}'),
        f'foot_{n}': ((X(30), 221, 0), (X(36), 234, 24), f'shin_{n}'),
    }


def neck(a):
    """The waistcoat's edge (picture y) at the angle `a` round him, 0 the eye: a deep V in front, high at the back."""
    a = abs((a + math.pi) % (2 * math.pi) - math.pi)
    return 150 - 62 * min(1.0, a / 1.35) ** 0.8


def skin(a, y, out):
    k = math.sqrt(max(0.0, 1 - ((y - C[1]) / R[1]) ** 2))
    n = 1 + out / 82
    return (C[0] + math.sin(a) * R[0] * k * n, C[1] + (y - C[1]) * n, C[2] + math.cos(a) * R[2] * k * n)


def ball(m):
    m.part('ball')
    b = m.egg(C, R, lambda i, j: BALL_DK if (i * 5 + j * 3) % 11 == 0 or i > 7 else BALL, 18, 10)
    # The marbling: curls that lie on him.
    for x, y, r, t in ((88, 34, 13, 0.4), (66, 88, 11, 2.2), (182, 66, 12, 1.2), (190, 98, 8, 3.4)):
        m.lie(b, [(x + math.cos(t + k * 0.8) * r * (1 - k * 0.09), y + math.sin(t + k * 0.8) * r * (1 - k * 0.09), 0.9 + 0.7 * math.sin(k / 8 * math.pi)) for k in range(9)], VEIN, 1.5, 3, 0.2)
    m.decal(b, [(74, 47, 56), (80, 39, 53), (88, 33, 46), (95, 30, 38)], SHEEN, 0.9, 1)
    for x, y, r in ((66, 54, 8.5), (141, 31, 9), (164, 31, 7.6)):
        p = b.front(x, y, -0.6)
        d = Vector(((x - C[0]) / R[0] ** 2, (y - C[1]) / R[1] ** 2, p[2] / R[2] ** 2)).normalized()
        m.turned(p, d, [(0, 0), (0, r + 2.4), (1.6, r + 2.2), (2, r), (1.1, 0)], lambda i, j: HOLE if i == 3 else SKIN_DK, 8)
    return b


def vest(m):
    n = 22
    ring = lambda f, out: [skin(2 * math.pi * j / n, f(2 * math.pi * j / n), out) for j in range(n)]
    lerp = lambda t: (lambda a: neck(a) + (176.5 - neck(a)) * t)

    def paint(i, j):
        a = (j + 0.5) / n * 2 * math.pi
        a = a - 2 * math.pi if a > math.pi else a
        if i == 0:
            return VEST_LT
        # The shirt shows where the waistcoat parts, wider the lower it goes.
        if abs(a) < 0.24 + 0.09 * i:
            return SHIRT
        return VEST_DK if i >= 5 else VEST
    m.rings([ring(neck, -2), ring(neck, 5), ring(lerp(.3), 4), ring(lerp(.55), 3.6), ring(lerp(.78), 3.4), ring(lerp(.93), 3.4), [(C[0], C[1] + R[1] + 3.4, 0)]], paint)
    # Its rolled edge, the two lapels and the buttons.
    m.tube([(*skin(a, neck(a), 5), 3.6) for a in (2 * math.pi * j / 18 for j in range(18))], VEST_LT, 4, 1.0, True)
    for s in (-1, 1):
        q = [(s * 0.10, 151, 6.4), (s * 0.34, 125, 6.4), (s * 0.66, 118, 6.4), (s * 0.60, 131, 7), (s * 0.72, 137, 7), (s * 0.40, 151, 6.6)]
        m.plate([skin(*p) for p in q][::s], 5, VEST_LT, 0)
    for y in (160, 169):
        m.ball(skin(0.03, y, 4.4), (3.6, 3.6, 2.4), BUTTON, 6, 3)
    # The gang's bow tie: his is the first and the biggest.
    m.part('tie')
    p = skin(0, 146, 5)
    for s in (-1, 1):
        m.tube([(p[0] + s * 3, p[1], p[2], 4), (p[0] + s * 14, p[1] - 1, p[2] + 1, 9), (p[0] + s * 25, p[1] - 1, p[2] - 3, 12)], '#b5442f', 6, 0.55)
    m.ball((p[0], p[1], p[2] + 3), (6.4, 6.4, 5), '#fff1d6', 7, 4)


def face(m, b):
    # Hollow eyes with an ember in each, under a brow like a kerb.
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 141 + s * d
        w = 1 if s < 0 else 0.86
        p = b.front(X(24 if s > 0 else 17), 72, -4)
        m.ball(p, (16.5 * w, 14.5, 7.5), SKIN_DK, 9, 3)
        m.ball((p[0], p[1] + 0.6, p[2] + 2.6), (13.8 * w, 12, 6), HOLE, 9, 3)
        m.ball((p[0] - s * 3.4, p[1] + 3, p[2] + 7.6), (4.4, 4.8, 2.4), EMBER, 7, 3)
        m.ball((p[0] - s * 3.4, p[1] + 3, p[2] + 9.6), (1.7, 2.2, 1.2), INK, 5, 3)
        o = 24 if s > 0 else 17
        m.tube([(*b.front(X(o - 17), 74, 1), 3), (*b.front(X(o - 9), 66, 3.6), 6.4), (*b.front(X(o + 4), 57, 4), 7), (*b.front(X(o + 17), 52, 1), 4.4)], SKIN_LT, 6)
        m.tube([(*b.front(X(o - 15), 76.5, 3), 1.6), (*b.front(X(o - 7), 69.5, 7), 2.4), (*b.front(X(o + 5), 61.5, 8), 2.2), (*b.front(X(o + 15), 57, 4), 1.2)], INK, 4)
    m.part('smirk')
    m.lie(b, [(98, 95, 1.2), (108, 101, 2.6), (124, 107, 3.4), (142, 108.5, 3.4), (160, 106, 3), (174, 100, 2.4), (180, 96, 1.2)], INK, 3, 4, 0.6)
    m.lie(b, [(94, 98, 2.4), (98, 92, 3.2), (106, 89, 2)], SKIN_LT, 3, 4, 0.4)
    m.lie(b, [(178, 102, 1.8), (182, 96, 2.4), (180, 90, 1.6)], SKIN_LT, 2, 4, 0.4)
    m.lie(b, [(130, 115, 1), (140, 117.5, 2.4), (152, 115, 1)], SKIN_LT, 2, 4, 0.2)
    # The roar: a great square mouth, two rows of teeth, his tongue.
    m.part('roar')
    xs = [138 + (i - 5) / 5 * 29 for i in range(11)]
    top = lambda x: 88 + 4 * abs((x - 138) / 29) ** 2
    low = lambda x: 131 - 13 * abs((x - 138) / 29) ** 3
    m.decal(b, [(x, top(x), low(x)) for x in xs], HOLE, 1.0, 4)
    rim = [(x, top(x) - 1) for x in xs] + [(x, low(x) + 1) for x in xs[::-1]]
    m.tube([(*b.front(x, y, 1.4), 3.2) for x, y in rim[::2]], SKIN_LT, 5, 1.0, True)
    m.decal(b, [(x, top(x) + 1, top(x) + 9 - 2 * abs((x - 138) / 25) ** 2) for x in xs[1:-1]], TOOTH, 2.4, 1)
    m.decal(b, [(x, low(x) - 7, low(x) - 0.5) for x in xs[2:-2]], TOOTH, 2.4, 1)
    for x in xs[2:-2:2]:
        m.strip(b.front(x, top(x) + 1.4, 2.7), b.front(x, top(x) + 8, 2.7), 0.9, '#b7a98a')
        m.strip(b.front(x + 3, low(x) - 6.4, 2.7), b.front(x + 3, low(x) - 1, 2.7), 0.9, '#b7a98a')
    m.ball(b.front(137, 117, 0.4), (12, 7, 4), '#d9606f', 8, 3)
    # Beaten: spirals, brows gone the other way, a wobbling mouth, a sticking plaster, tears.
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 141 + s * d
        o = 24 if s > 0 else 17
        m.spiral_eye(b, X(o), 74, 14 if s < 0 else 12.4, BACK)
        m.tube([(*b.front(X(o - 13), 52, 3 - BACK), 2.4), (*b.front(X(o), 55, 4 - BACK), 5), (*b.front(X(o + 14), 63, 2.5 - BACK), 3)], SKIN_LT, 5)
        m.tube([(*b.front(X(o + 9), 90, 0.6 - BACK), 1.6), (*b.front(X(o + 11), 104, 0.6 - BACK), 4)], '#8fc7ea~wet', 4)
    m.tube([(*b.front(x, y, 0.8 - BACK), 3.4) for x, y in ((112, 118), (122, 110), (134, 107), (146, 109), (156, 106), (168, 112))], INK, 5)
    for t in (45, -45):
        p = b.front(92, 104, 1 - BACK)
        m.box(p, (24, 8, 3), PLASTER, 0, (0, -24, t))
    # The crack in his crown, and the chips it stands on.
    m.part('crack')
    d = (0, 14, -20)
    at = lambda x, y, out=1.2: tuple(a + e for a, e in zip(b.front(x, y, out), d))
    for line in ([(146, 14, 4), (150, 26, 3.4), (144, 36, 3), (154, 44, 2.4), (150, 54, 1.4)], [(150, 26, 3), (164, 30, 2.8), (172, 42, 2.4), (184, 48, 1.4)], [(144, 36, 2.4), (132, 42, 2), (126, 50, 1.2)], [(164, 30, 2), (174, 26, 1.4)]):
        m.tube([(*at(x, y), r) for x, y, r in line], HOLE, 4)
    for x, y, r, t in ((160, 22, 7, 20), (138, 20, 6, 70), (172, 34, 5, 40)):
        q = at(x, y, 4)
        m.box(q, (r * 1.7, r * 1.3, r), SKIN_LT, 0, (t, t * 2, t))


def limb(m, a, b, ra, rb):
    m.tube([(*a, ra), (*((p + q) / 2 for p, q in zip(a, b)), (ra + rb) / 2 * 0.94), (*b, rb)], SKIN, 6)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, e, w = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'hand_{n}'][0]
        m.part(f'arm_{n}')
        m.ball(a, (12, 12, 12), VEST_LT, 7, 3)  # the armhole
        limb(m, a, e, 7.6, 7)
        m.part(f'fore_{n}')
        m.ball(e, (7.4, 7.4, 7.4), SKIN, 6, 3)
        limb(m, e, w, 7, 6.6)
        # A fist like a mallet, a wrist strap, knuckles.
        m.part(f'hand_{n}')
        d = (Vector(w) - Vector(e)).normalized()
        p = Vector(w) + d * 12
        m.tube([(*(Vector(w) - d * 4), 8.6), (*(Vector(w) + d * 3), 9.2)], VEST, 7)
        m.ball(tuple(p), (17, 16, 15), SKIN, 8, 4)
        for k in range(4):
            x = p.x + (k - 1.5) * 7.6
            m.tube([(x, p.y - 4, p.z + 12, 4.4), (x, p.y + 6, p.z + 15, 5), (x, p.y + 13, p.z + 8, 4.2)], SKIN_LT if k % 2 else SKIN, 4)
        m.tube([(p.x - s * 15, p.y - 6, p.z + 6, 4.4), (p.x - s * 9, p.y - 7, p.z + 14, 4.6), (p.x + s * 1, p.y - 6, p.z + 17, 4)], SKIN_LT, 4)


def legs(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, k, f = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'foot_{n}'][0]
        m.part(f'thigh_{n}')
        limb(m, a, k, 9.5, 8)
        m.part(f'shin_{n}')
        limb(m, k, f, 8, 7.4)
        m.tube([(f[0], 209, f[2], 9), (f[0], 215, f[2], 9.4)], SHOE_C, 7)
        m.part(f'foot_{n}')
        P = lambda u, y, z: (f[0] + s * (u + z * 0.22), y, z)
        m.tube([(*P(0, 236, -13), 9), (*P(0, 236, 8), 12), (*P(0, 236, 27), 12.4), (*P(0, 236, 38), 7)], SOLE, 7, 0.5)
        m.ball(P(0, 226, -4), (13.4, 13, 13), SHOE_R, 8, 4)
        m.ball(P(0, 229, 10), (13, 9.6, 14), SHOE_R, 8, 3)
        m.ball(P(0, 230, 25), (12.8, 8, 13), SHOE_C, 8, 3)
        for z in (5, 15):
            m.tube([(*P(-6.5, 222 + z * 0.12, z), 1.5), (*P(0, 218.4 + z * 0.2, z + 1.5), 1.7), (*P(6.5, 222 + z * 0.12, z), 1.5)], LACE, 3)


def build():
    m = BossModel('gutter_rig')
    b = ball(m)
    vest(m)
    face(m, b)
    arms(m)
    legs(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
ROAR = dict(smirk=(0, 0, 0, 0, OUT, 0))
CALM = dict(roar=(0, 0, 0, 0, OUT, 0))
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), smirk=(0, 0, 0, 0, OUT, 0), roar=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), crack=(0, 0, 0, 0, -20 * PX, 14 * PX))


def squat(a, side=0.0, wide=0.0):
    """Knees bent `a` degrees with his feet where they were."""
    down = 50 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, wide + side, 0), shin_l=(2 * a, 0, 0), foot_l=(-a, -wide - side, 0),
                thigh_r=(-a, side - wide, 0), shin_r=(2 * a, 0, 0), foot_r=(-a, wide - side, 0))


#: Fists on his hips, more or less.
EASE = dict(arm_l=(6, 14, 0), fore_l=(-10, -62, 0), hand_l=(0, 10, 0), arm_r=(6, -14, 0), fore_r=(-10, 62, 0), hand_r=(0, -10, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # He rocks like a ball that cannot settle, swings his fists, and taps a toe.
        k = max(0.0, f(2 * p, 1))
        tap = max(0.0, f(4 * p, 1)) if p > 0.5 else 0.0
        return over(EASE, CALM, squat(7 + f(2 * p, 4), f(p, 2.4)), dict(
            ball=(f(2 * p, 4, .1), f(p, 9), f(p, 12, .12)), tie=(0, f(2 * p, 8, .1), 0),
            arm_l=(30 * k, f(p, 6), -20 * k), fore_l=(40 * k, -20 * k, 0), arm_r=(30 * k, f(p, 6), 20 * k), fore_r=(40 * k, 20 * k, 0), foot_r=(-22 * tap, 0, 0)))

    def gloat(p):
        # He roars with laughter: bouncing from shoe to shoe, rolling right over onto each side, beating his waistcoat.
        q = abs(math.sin(p * 4 * math.pi))
        h = f(p, 1)
        return over(ROAR, squat(24 - 22 * q, f(p, 6)), dict(
            hips=(0, 0, 0, 0, 0, 5 * q), ball=(-14 + 12 * q, f(p, 24), f(p, 12, .2)), thigh_l=(-42 * max(0.0, h), 0, 0), thigh_r=(-42 * max(0.0, -h), 0, 0),
            arm_l=(20, 60 + 46 * q, 0), fore_l=(20, 40, 0), arm_r=(20, -60 - 46 * q, 0), fore_r=(20, -40, 0), tie=(0, f(2 * p, 20), 0)))
    cocked = over(ROAR, squat(30, 0, 18), dict(
        ball=(-16, 9, 12), arm_l=(0, 100, 0), fore_l=(0, 84, 0), hand_l=(0, 10, 0), arm_r=(0, -88, 0), fore_r=(0, -86, 0), hand_r=(0, -10, 0), tie=(-10, 0, 0)))
    shake = lambda k: over(cocked, dict(arm_l=(0, 6 * k, 0), arm_r=(0, 7 * k, 0), ball=(0, 4 * k, 2 * k), tie=(0, 16 * k, 0), hips=(0, 0, 0, 0.8 * k, 0, 0)))
    gather = over(CALM, squat(46), dict(ball=(24, -4, -10), arm_l=(40, -10, 0), fore_l=(40, 0, 0), arm_r=(40, 10, 0), fore_r=(40, 0, 0)))
    attack = once(24, [(0, over(EASE, CALM)), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # A bowler's follow-through: over the front foot, the back leg flung out behind.
    fling = over(ROAR, dict(
        hips=(0, 0, 0, 3, -8, -6), thigh_l=(34, 14, 0), shin_l=(20, 0, 0), foot_l=(-20, 0, 0), thigh_r=(-46, -8, 0), shin_r=(48, 0, 0), foot_r=(-4, 0, 0),
        ball=(26, 10, -24), arm_l=(104, 30, 0), fore_l=(10, 10, 0), arm_r=(-40, -40, 0), fore_r=(0, -20, 0), tie=(30, 0, 0)))
    after = over(EASE, CALM, squat(22), dict(ball=(14, -6, -12), arm_l=(40, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(ball=(6, 0, -6)))), (10, after), (15, over(EASE, CALM))])
    knock = over(DAZE, dict(
        hips=(0, 0, 0, 0, 5, 3), ball=(-32, -12, 16), arm_l=(10, 92, 0), fore_l=(0, 30, 0), arm_r=(10, -84, 0), fore_r=(0, -30, 0), tie=(-50, 0, 0),
        thigh_l=(-44, 14, 0), shin_l=(30, 0, 0), foot_l=(-24, 0, 0), thigh_r=(-14, -14, 0), shin_r=(14, 0, 0)))
    buckle = over(DAZE, squat(38), dict(ball=(18, 14, -10), arm_l=(16, -8, 0), arm_r=(16, 8, 0), tie=(20, 0, 0)))
    hit = once(12, [(0, over(DAZE, EASE)), (2, knock), (6, buckle), (9, over(DAZE, squat(12), dict(ball=(-6, -8, 4)))), (12, over(DAZE, EASE))])

    def dizzy(p):
        # Cracked and soaked: he goes round like a ball in a basin, fists dragging.
        return over(DAZE, squat(24 + f(2 * p, 8), f(p, 5)), dict(
            ball=(4 + f(p, 13, .25), f(p, 19), f(p, 14, .1)), arm_l=(10 + f(p, 14, .1), -14 + f(p, 12), 0), fore_l=(14, -8 + f(p, 14, -.1), 0),
            arm_r=(10 + f(p, 14, .6), 14 + f(p, 12), 0), fore_r=(14, 8 + f(p, 14, -.1), 0), tie=(f(p, 14), f(p, 24, .1), 0)))
    sat = lambda k=0.0, up=0.0, turn=0.0: over(DAZE, dict(
        hips=(0, 0, 0, 0, 4, -19 + up), thigh_l=(-86 + k, 20, 0), shin_l=(10, 0, 0), foot_l=(-10 - k, 0, 0), thigh_r=(-82 + k, -26, 0), shin_r=(4, 0, 0), foot_r=(-6 - k, 0, 0),
        ball=(-4 + k, 10 + turn, -6), arm_l=(20, 18, 0), fore_l=(0, 30 + k, 0), arm_r=(20, -16, 0), fore_r=(0, -30 - k, 0), tie=(10, 16, 0)))
    up_ = over(DAZE, dict(hips=(0, 0, 0, 0, 3, 11), ball=(-24, 26, 40), arm_l=(0, 120, 0), arm_r=(0, -110, 0), fore_l=(0, 40, 0), fore_r=(0, -40, 0), thigh_l=(-70, 20, 0), shin_l=(60, 0, 0), thigh_r=(-50, -20, 0), shin_r=(70, 0, 0), tie=(-40, 0, 0)))
    defeat = once(34, [(0, over(DAZE, EASE)), (3, knock), (9, up_), (15, sat(14, -1.5, -14)), (18, sat(-16, 5, 12)), (22, sat(8, 0, -10)), (26, sat(-6, 0, 6)), (30, sat(3, 0, -3)), (34, sat())])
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
    ends(build, BONES, clips(), 'gutter_rig')
