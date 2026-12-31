"""Admiral Fang, the villain of Antarctica: a leopard seal who has given himself every medal there is (docs/WORLD_ANTARCTICA_2026-12-30.md). He stands
reared up on his tail. Drawn over his painting (public/sprites/visitors/fang_windup.webp) but facing the eye: his yellow eyes stand high and wide, clear of
the aim ring, which sits in his mouth, and his cap is pushed back so that its peak never shades them. Run: blender -b --python fang_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from antarctica_plan import GOLD_, GOLD_DK, NAVY, NAVY_DK, NAVY_LT, PEAK, SNOW_, TAU, cap, fang, spike  # noqa: E402

HIDE, HIDE_DK, HIDE_LT, SPOT = '#7887ad~wet', '#4c587f~wet', '#a5b4d4~wet', '#2f3759'
BELLY, BELLY_DK, CLAW, IRIS, SOCKET = '#f3ecdf~wet', '#c5bfcd', '#2a2d4c', '#ffd93c', '#39436a'
MAW, GUM, TONGUE, RED = '#4a1234', '#b23a5e', '#ff7f94~wet', '#e2344a'
#: How far the dizzy eyes wait inside the skull, px; half the gap between the eyes, their height and depth.
BACK = 27
EX, EY, EZ = 31, 60, 36
BONES = {
    'hips': ((128, 226, -8), (128, 190, -6), None),
    'chest': ((128, 190, -6), (128, 134, -2), 'hips'),
    'head': ((128, 124, -4), (128, 60, 4), 'chest'),
    'jaw': ((128, 100, -6), (128, 122, 66), 'head'),
    'tongue': ((128, 112, 16), (128, 114, 58), 'jaw'),
    'ok': ((128, EY, EZ - 6), (128, 48, 30), 'head'),
    'daze': ((128, EY, 10), (128, 48, 10), 'head'),
    'lid_l': ((98, 44, 44), (74, 38, 40), 'head'),
    'lid_r': ((158, 44, 44), (182, 38, 40), 'head'),
    'cap': ((128, 40, -4), (128, 6, -10), 'head'),
    'arm_l': ((80, 148, 4), (46, 156, 18), 'chest'),
    'fore_l': ((46, 156, 18), (22, 118, 34), 'arm_l'),
    'arm_r': ((176, 148, 4), (210, 156, 18), 'chest'),
    'fore_r': ((210, 156, 18), (234, 118, 34), 'arm_r'),
    'tie': ((128, 142, 42), (128, 182, 50), 'chest'),
    'medal': ((158, 160, 40), (158, 184, 44), 'chest'),
    'tail': ((112, 222, -36), (62, 230, -58), 'hips'),
    'tail_b': ((62, 230, -58), (22, 212, -60), 'tail'),
}


def spots(m, on, places):
    for x, y, r in places:
        m.ball(on.front(x, y, -.7), (r, r * .82, 2.6), SPOT, 6, 2)


def body(m):
    m.part('hips')
    base = m.egg((128, 212, -8), (62, 34, 52), HIDE, 13, 5)
    spots(m, base, ((78, 206, 5), (88, 222, 6), (176, 204, 6), (168, 224, 5), (184, 216, 4)))
    m.ball((128, 214, 8), (42, 28, 40), BELLY, 11, 5)
    m.part('chest')
    trunk = m.egg((128, 172, -4), (58, 52, 46), HIDE, 12, 6)
    front = m.egg((128, 178, 8), (42, 48, 41), BELLY, 12, 6)
    for k in range(3):
        y, w = 176 + k * 14, 31 - 3 * k
        m.lie(front, [(128 + w * u, y + 5 * (1 - u * u), 1.6) for u in (-1, 0, 1)], BELLY_DK, 1.7, 3)
    spots(m, trunk, ((78, 176, 6), (84, 194, 4), (74, 160, 4), (178, 176, 5), (172, 194, 6), (182, 162, 4), (90, 150, 4), (166, 150, 5)))
    m.tube([(128, 146, -4, 40), (128, 122, -4, 42)], HIDE, 11)
    # The neckerchief: a navy collar, its white line, the knot.
    m.tube([(128 + math.sin(a) * 47, 138 + 5 * math.cos(a), -2 + math.cos(a) * 42, 8) for a in (TAU * j / 12 for j in range(12))], NAVY, 6, 1.0, True)
    m.tube([(128 + math.sin(a) * 50, 145 + 5 * math.cos(a), -2 + math.cos(a) * 45, 2.6) for a in (TAU * j / 12 for j in range(12))], SNOW_, 3, 1.0, True)
    m.part('tie')
    m.ball((128, 148, 50), (10, 9, 8), NAVY_LT, 8, 5)
    for s in (-1, 1):
        m.plate([(128 + s * 3, 152, 52), (128 + s * 12, 155, 50), (128 + s * 28, 186, 56), (128 + s * 7, 184, 59)][::s], 6, NAVY, 1)
        m.strip((128 + s * 9, 179, 58.6), (128 + s * 25, 180.6, 56.6), 4.4, SNOW_, 0.9)
    m.part('medal')
    for k, (x, y, rib) in enumerate(((150, 160, RED), (168, 158, '#2fb5a8'))):
        z = 48 - k * 8
        m.box((x, y, z), (12, 11, 4), rib, 0)
        m.box((x, y, z + 1), (4, 11, 4), SNOW_, 0)
        m.turned((x, y + 14, z + 1), (.1 + k * .3, .05, 1), [(-2, 0), (-2, 8.6), (2.4, 8.6), (2.4, 5.6), (3.4, 0)], lambda i, j: GOLD_DK if i in (1, 2) else GOLD_, 8)


def head(m):
    m.part('head')
    skull = m.egg((128, 74, -4), (55, 46, 47), HIDE, 15, 8)
    spots(m, skull, ((80, 76, 5), (84, 92, 4), (176, 78, 5), (172, 94, 4), (92, 42, 5), (164, 42, 5), (128, 44, 4)))
    # The muzzle: broad and flat like a big cat's, the upper lip all teeth.
    m.egg((128, 86, 26), (44, 19, 40), HIDE_LT, 12, 5)
    m.ball((128, 77, 64), (13, 8.5, 8), '#23253e~wet', 9, 5)
    m.ball((128, 98, 14), (44, 9, 40), MAW, 10, 3)
    lip = [(128 + k * 47, 97 + 7 * k * k, 56 - 40 * abs(k) ** 2.4, 6.6 - 1.6 * abs(k)) for k in (-1, -.8, -.5, -.2, .2, .5, .8, 1)]
    m.tube(lip, HIDE_LT, 6)
    for i in range(8):
        k = (i - 3.5) / 3.5
        fang(m, 128 + k * 41, 101 + 6 * k * k, 54 - 35 * abs(k) ** 2.4, 9.6, (14, 26, 13, 10, 10, 13, 26, 14)[i], TOOTH, 7)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        for d in (-1, 0, 1):
            m.tube([(X(26), 90 + d * 4, 56, 1.8), (X(68), 92 + d * 13, 50, 1)], CLAW, 3)
        for x, y in ((19, 86), (27, 90)):
            m.ball((X(x), y, 63 - x * .3), 2, SPOT, 4, 2)
        m.ball((X(EX), EY, EZ - 16), (24, 23, 18), HIDE, 9, 4)
        m.ball((X(EX), EY, EZ - 7), (19.6, 19, 9), SOCKET, 10, 3)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(EX), EY, EZ), (17.4, 16.6, 10), IRIS, 10, 4)
        m.ball((X(EX - 5), EY + 1, EZ + 8), (5.2, 9, 3.4), INK, 8, 4)
        m.ball((X(EX - 5) - 2.4, EY - 3.4, EZ + 11), 2.3, WHITE, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        px, pz = 128 + s * EX, EZ + 1 - BACK
        m.ball((px, EY, pz), (18.6, 18, 9), '#fffbe6', 9, 4)
        pts = []
        for i in range(10):
            a, k = i / 9 * math.pi * 3.1, 16.8 * (0.06 + 0.8 * i / 9)
            pts.append((px + math.sin(a) * k, EY - math.cos(a) * k, pz + 9 * math.sqrt(max(0.05, 1 - (k / 16.8) ** 2)) + 0.8, 1.9))
        m.tube(pts, '#3a3a58', 3)
    for s, n in ((-1, 'lid_l'), (1, 'lid_r')):
        m.part(n)  # heavy brows, low at the nose
        X = lambda d: 128 + s * d
        m.tube([(X(9), 52, EZ + 12, 5.4), (X(22), 43, EZ + 14, 7.4), (X(38), 38, EZ + 7, 7), (X(52), 42, EZ - 6, 4)], CLAW, 7)
    m.part('cap')
    cap(m, 128, 34, -4, 1.42, 0, 0.34)
    for s in (-1, 1):  # gold leaf on the peak
        m.tube([(128 + s * 5, 41, 36, 2.6), (128 + s * 14, 40, 33, 3.4), (128 + s * 22, 39, 27, 1.6)], GOLD_, 4)


def jaw(m):
    m.part('jaw')
    rows = [[(128, 108, -32)]]
    for z, w, y0, y1 in ((-20, 42, 98, 122), (6, 49, 100, 130), (30, 46, 104, 133), (50, 36, 107, 131), (62, 20, 111, 126)):
        rows.append([(128 + math.sin(TAU * j / 12) * w, (y0 + y1) / 2 - math.cos(TAU * j / 12) * (y1 - y0) / 2, z) for j in range(12)])
    rows.append([(128, 118, 67)])
    m.rings(rows, lambda i, j: BELLY if 3 <= j <= 9 else HIDE)
    m.ball((128, 105, 14), (41, 7.5, 42), MAW, 10, 3)
    m.tube([(128 + k * 44, 108 - 6 * k * k, 56 - 40 * abs(k) ** 2.4, 4.8) for k in (-1, -.8, -.5, -.2, .2, .5, .8, 1)], GUM, 4)
    for i in range(7):
        k = (i - 3) / 3
        fang(m, 128 + k * 39, 107 - 5 * k * k, 58 - 37 * abs(k) ** 2.4, 9.4, -(13, 24, 12, 10, 12, 24, 13)[i], TOOTH, 7)
    m.part('tongue')
    m.tube([(128, 104, -2, 14), (128, 100, 24, 18), (128, 103, 44, 14)], TONGUE, 8, .42)


def limbs(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(40), 150, 0, 20), (*a, 21), (*b, 16)], HIDE, 8)
        m.ball((X(66), 150, 24), (6, 5, 3), SPOT, 6, 2)
        # The epaulette: a gold board, a fat fringe hanging off its end.
        m.ball((X(52), 132, 4), (22, 8, 20), GOLD_, 9, 4, s * 16)
        for k in range(5):
            q = (k - 2) / 2 * 1.25
            x, z = X(52 + math.cos(q) * 20), 4 + math.sin(q) * 19
            m.tube([(x, 137 + 3 * math.cos(q), z, 4.6), (x + s * 4, 155 + 3 * math.cos(q), z + 1, 4)], GOLD_ if k % 2 else GOLD_DK, 4)
        m.part(f'fore_{n}')  # a flipper, broad as an oar, five claws along its edge
        m.tube([(*b, 16.6), ((b[0] + c[0]) / 2 + s * 4, 134, 28, 19), (c[0] + s * 1, 110, 36, 19), (c[0] - s * 2, 92, 38, 11)], HIDE, 8, 0.62)
        m.ball(((b[0] + c[0]) / 2 + s * 4, 136, 40), (7, 9, 3), SPOT, 6, 2)
        for k in range(5):
            q = math.radians(-46 + 23 * k)
            e = (c[0] + math.sin(q) * 17, 104 - math.cos(q) * 17, 38)
            m.tube([(c[0] + math.sin(q) * 6, 106 - math.cos(q) * 6, 37, 6), (*e, 5.4)], HIDE_DK, 4)
            spike(m, e, (e[0] + math.sin(q) * 14, e[1] - math.cos(q) * 14, 44), 4.6, CLAW, 4)
    m.part('tail')
    a, b, c = BONES['tail'][0], BONES['tail_b'][0], BONES['tail_b'][1]
    m.tube([(124, 214, -24, 34), (*a, 29), (86, 230, -52, 21), (*b, 15)], HIDE, 10, .9)
    m.ball((92, 214, -30), (8, 6, 4), SPOT, 6, 2)
    m.part('tail_b')
    m.tube([(*b, 15.4), (40, 222, -62, 11)], HIDE_DK, 8)
    for d in (-1, 1):
        m.tube([(42, 222, -62, 8), (22, 208 + d * 16, -62, 13), (6, 198 + d * 28, -62, 5)], HIDE_DK, 7, .45)


def build():
    m = BossModel('fang_rig')
    body(m)
    head(m)
    jaw(m)
    limbs(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The yellow eyes slip back into the skull, the spirals come out, the brows go up in the middle, the cap slides.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), lid_l=(0, -34, 0, -2, 2, 8), lid_r=(0, 34, 0, 2, 2, 8), jaw=(8, 0, 0), cap=(-14, 12, 0, 1, 3, 4))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    wag = lambda p, k=1.0: dict(tail=(0, 0, f(p, 12 * k)), tail_b=(f(p, 16 * k, -.14), 0, f(p, 18 * k, -.14)))
    cloth = lambda p, k=1.0: dict(tie=(f(2 * p, 6 * k, -.1), f(p, 7 * k), 0), medal=(f(2 * p, 5 * k, -.15), f(p, 14 * k, -.1), 0))
    salute = dict(arm_r=(-10, -52, 0), fore_r=(-10, -72, 0))

    def idle(p):
        # He sways like a snake on his tail, his claws opening, and licks his chops; the cap rides a beat behind.
        w, b = f(p, 1), f(2 * p, 1)
        return over(wag(p), cloth(p), dict(
            hips=(0, 4 * w, 5 * w), chest=(2 * b, 5 * f(p, 1, -.08), 5 * f(p, 1, .1)), head=(-2 - 3 * f(2 * p, 1, .1), -7 * f(p, 1, -.05), 9 * f(p, 1, -.2)), cap=(2 * f(2 * p, 1, -.12), 4 * f(p, 1, -.2), 0),
            jaw=(6 + 6 * f(2 * p, 1, .3), 0, 0), tongue=(5 * b, 0, f(p, 10)), lid_l=(0, 5 * b, 0), lid_r=(0, -5 * f(2 * p, 1, .3), 0),
            arm_l=(4 * b, 5 + 8 * w, 0), fore_l=(f(2 * p, 10, .2), 10 * f(p, 1, -.1), 0), arm_r=(4 * f(2 * p, 1, .5), -5 + 8 * w, 0), fore_r=(f(2 * p, 10, .7), 10 * f(p, 1, -.1), 0)))

    def gloat(p):
        # He claps his flippers over his own cleverness, as his kind do, and barks.
        q, w = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(wag(p, 1.8), cloth(p, 1.8), dict(
            hips=(0, 5 * w, 0, 2 * w, 0, 3.4 * q), chest=(-10 + 4 * q, -4 * w, 0), head=(-12 + 6 * q, 0, 9 * w), jaw=(28 - 16 * q, 0, 0), tongue=(-10 * q, 0, f(p, 10)), cap=(-8 * q, 0, 0, 0, 0, 3 * q),
            arm_l=(-30, -30 * q + 10, 34 * q), fore_l=(-10, 44 * q, 0), arm_r=(-30, 30 * q - 10, -34 * q), fore_r=(-10, -44 * q, 0), lid_l=(0, 9, 0), lid_r=(0, -9, 0)))
    # The roar of his painting: reared right up, both flippers high, jaws as wide as they go.
    roar = dict(hips=(-6, 0, 0, 0, 3, 0), chest=(-14, 0, 0, 0, 0, 1), head=(-6, 0, 0), jaw=(34, 0, 0), tongue=(-14, 0, 0), cap=(-14, 0, 0, 0, 0, 2), lid_l=(0, 10, 0), lid_r=(0, -10, 0),
                arm_l=(-8, 44, 0), fore_l=(-10, -14, 0), arm_r=(-8, -44, 0), fore_r=(-10, 14, 0), tie=(-24, 0, 0), medal=(-30, 0, 0), tail=(0, 0, 14), tail_b=(-20, 0, 18))
    shake = lambda k: over(roar, dict(chest=(0, 3 * k, 0), head=(3 * k, 4 * k, 5 * k), jaw=(-5 * k, 0, 0), tongue=(6 * k, 0, 9 * k), cap=(0, 5 * k, 0), arm_l=(0, 8 * k, 0), arm_r=(0, 8 * k, 0), fore_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), tail_b=(0, 0, 14 * k)))
    gather = dict(hips=(0, 0, 0, 0, 0, -2), chest=(16, 0, 0, 0, 0, -3), head=(-10, 0, 0), jaw=(-2, 0, 0), arm_l=(26, -14, 0), fore_l=(-20, 20, 0), arm_r=(26, 14, 0), fore_r=(-20, -20, 0), lid_l=(0, 8, 0), lid_r=(0, -8, 0), tail=(0, 0, -12), tie=(16, 0, 0))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # He bowls the recruit along the ice underarm: right flipper back behind him, then low and through.
    wind = dict(hips=(-4, 0, -12, 0, 3, 0), chest=(-8, -8, -34), head=(0, 4, 34), jaw=(16, 0, 0), arm_l=(-40, 16, 0), fore_l=(-20, 0, 0), arm_r=(64, -10, 0), fore_r=(60, -30, 0), lid_l=(0, 9, 0), lid_r=(0, -9, 0), tie=(-10, -20, 0), cap=(-4, 0, 0), tail=(0, 0, 16))
    bowl = dict(hips=(8, 0, 16, 0, -6, -1), chest=(26, 6, 30), head=(-20, -4, -30), jaw=(30, 0, 0), tongue=(-10, 0, 0), arm_l=(30, 36, 0), fore_l=(20, 0, 0), arm_r=(-64, -22, 0), fore_r=(-60, -50, 0), lid_l=(0, 10, 0), lid_r=(0, -10, 0), tie=(40, 10, 0), medal=(40, 0, 0), cap=(10, 0, 0, 0, -1, 1), tail=(0, 0, -18), tail_b=(0, 0, -22))
    after = dict(chest=(8, 0, 10), head=(-6, 0, -8), jaw=(10, 0, 0), arm_r=(-26, -10, 0), fore_r=(-24, -20, 0), arm_l=(8, 10, 0), tie=(-10, 0, 0), medal=(-14, 0, 0))
    throw = once(15, [(0, shake(0)), (3, wind), (5, bowl), (7, over(bowl, dict(chest=(4, 0, 4), arm_r=(-14, 0, 0)))), (11, after), (15, {})])
    limp = dict(arm_l=(16, -44, 0), fore_l=(14, -50, 0), arm_r=(16, 44, 0), fore_r=(14, 50, 0), tail=(0, 0, -10), tail_b=(10, 0, -18))
    knock = over(DAZE, dict(hips=(-8, 0, 0, 0, 4, 1), chest=(-20, -8, 12), head=(-18, 10, 14), jaw=(24, 0, 0), tongue=(-24, 0, 16), cap=(-30, 10, 0, 1, 2, 9), arm_l=(-10, 40, 0), fore_l=(0, -20, 0), arm_r=(-10, -36, 0), fore_r=(0, 20, 0), tie=(-50, 0, 0), medal=(-60, 0, 0), tail_b=(-24, 0, 24)))
    buckle = over(DAZE, limp, dict(hips=(4, 0, 0), chest=(20, 6, -8), head=(0, -8, -8), tie=(24, 0, 0), medal=(30, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, limp, dict(head=(-6, 0, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # He goes round on his tail like a spun plate running down.
        return over(DAZE, limp, wag(p, .8), cloth(p, 1.6), dict(
            hips=(f(p, 5, .25), f(p, 6), 0), chest=(8 + f(p, 8, .25), f(p, 9), f(p, 6)), head=(-6 + f(p, 9, .3), f(p, 13, .05), f(p, 14, .1)), cap=(f(p, 6, .3), f(p, 9, -.1), 0),
            jaw=(6 + f(2 * p, 5), 0, 0), tongue=(10 + f(2 * p, 7), 0, 8 + f(p, 14)), arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0)))
    # Beaten, he goes down on his belly as a seal does, chin on the ice, and salutes.
    flat = lambda k=0.0, up=0.0: over(DAZE, dict(hips=(20, 0, 0, 0, -2, -3 + up), chest=(44 + k, 4, 0, 0, 0, -4), head=(-46 - k, 8, 6), jaw=(4, 0, 0), tongue=(12, 0, 10), cap=(0, 14, 0, 2, 3, 4),
                                      arm_l=(-20, -34, 0), fore_l=(-30, -66, 0), arm_r=(-20, 34, 0), fore_r=(-30, 66, 0), tie=(-40, 0, 0), medal=(-40, 0, 0), tail=(-6, 0, 10), tail_b=(-10 - k, 0, 12)))
    reel = over(DAZE, dict(hips=(-4, 8, 0, -3, 3, 0), chest=(-14, -14, 18), head=(-16, -14, 14), jaw=(14, 0, 0), cap=(-16, -20, 0, -2, 1, 6), arm_l=(0, 30, 0), fore_l=(0, -20, 0), arm_r=(0, -48, 0), fore_r=(0, 20, 0), tie=(-30, -20, 0), medal=(-30, 0, 0), tail=(0, 0, 20), tail_b=(-20, 0, 24)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, flat(8, 0)), (19, flat(-8, 3)), (23, flat(4)), (28, over(flat(0), {n: tuple(a * .6 for a in v) for n, v in salute.items()})), (34, flat())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'fang_rig')
