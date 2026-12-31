"""Deep Gloom, the villain of Under the Sea: an anglerfish on his hind legs who is mostly mouth, his lamp hung out in front on its stalk
(docs/WORLD_SEA_2026-12-30.md). Drawn over his painting (public/sprites/visitors/gloom_idle.webp) but facing the eye: his eyes stand high on his skull, clear of
the aim ring, which sits in his maw. Run: blender -b --python gloom_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from sea_plan import BRASS, BULB, BULB_LT, TAU, fan, fang, spike, web  # noqa: E402

SKIN, SKIN_D, SKIN_L, SCALE, BELLY, BELLY_D = '#6a72c4~wet', '#4a4f98~wet', '#97a2ea~wet', '#3b3f80', '#e4dcf4~wet', '#b9add6'
FIN, FIN_L, RAY, CLAW = '#e2688f~wet', '#ff9fb6~wet', '#7d3566', '#fff3d6'
MAW, GUM, TONGUE, IRIS, SOCKET, STALK = '#4a1234', '#a8325c', '#ff7f9c~wet', '#ffd23c', '#2f3370', '#4a4f98~wet'
#: How far the dizzy eyes wait inside their sockets, px.
BACK = 27
#: Where the eyes stand: half the gap, height, depth.
EX, EY, EZ = 33, 56, 46
BONES = {
    'hips': ((128, 192, -8), (128, 176, -8), None),
    'chest': ((128, 184, -8), (128, 130, -6), 'hips'),
    'head': ((128, 118, -8), (128, 60, 0), 'chest'),
    'jaw': ((128, 104, -8), (128, 124, 66), 'head'),
    'tongue': ((128, 118, 18), (128, 118, 64), 'jaw'),
    'ok': ((128, 60, 40), (128, 50, 40), 'head'),
    'lid_l': ((96, 42, 54), (76, 38, 54), 'head'),
    'lid_r': ((160, 42, 54), (180, 38, 54), 'head'),
    'daze': ((128, 60, 24), (128, 50, 24), 'head'),
    'lure': ((128, 40, 22), (136, 14, 34), 'head'),
    'bulb': ((196, 24, 62), (198, 44, 62), 'lure'),
    'fin_l': ((74, 92, -6), (34, 86, -16), 'head'),
    'fin_r': ((182, 92, -6), (222, 86, -16), 'head'),
    'arm_l': ((86, 160, 14), (58, 178, 30), 'chest'),
    'fore_l': ((58, 178, 30), (52, 160, 56), 'arm_l'),
    'arm_r': ((170, 160, 14), (198, 178, 30), 'chest'),
    'fore_r': ((198, 178, 30), (204, 160, 56), 'arm_r'),
    'thigh_l': ((102, 196, -4), (90, 214, 8), 'hips'),
    'foot_l': ((90, 226, 0), (84, 238, 34), 'thigh_l'),
    'thigh_r': ((154, 196, -4), (166, 214, 8), 'hips'),
    'foot_r': ((166, 226, 0), (172, 238, 34), 'thigh_r'),
    'tail': ((112, 192, -34), (62, 206, -66), 'hips'),
    'tail_b': ((62, 206, -66), (30, 190, -74), 'tail'),
}


def body(m):
    m.part('hips')
    m.ball((128, 190, -10), (42, 24, 36), SKIN_D, 10, 5)
    m.part('chest')
    trunk = m.egg((128, 166, -10), (50, 42, 44), SKIN, 11, 6)
    front = m.egg((128, 172, 4), (38, 35, 37), BELLY, 11, 6)
    for k in range(3):
        y, w = 162 + k * 12, 28 - 3 * k
        m.lie(front, [(128 + w * u, y + 4 * (1 - u * u), 1.5) for u in (-1, 0, 1)], BELLY_D, 1.7, 4)
    for x, y, r in ((82, 158, 6), (88, 144, 4), (174, 156, 6), (168, 142, 4), (84, 176, 4), (174, 178, 5)):
        m.ball(trunk.front(x, y, -.6), (r, r * .9, 2.4), SCALE, 5, 2)


def head(m):
    m.part('head')
    m.tube([(128, 136, -10, 40), (128, 112, -8, 48)], SKIN, 11)
    skull = m.egg((128, 74, -4), (64, 50, 50), SKIN, 14, 7)
    for x, y, r in ((74, 76, 6), (80, 92, 4), (182, 78, 6), (176, 94, 4), (104, 34, 5), (152, 33, 4)):
        m.ball(skull.front(x, y, -.6), (r, r * .9, 2.4), SCALE, 5, 2)
    # The upper lip: a heavy lid over the maw, all teeth.
    lip = [(128 + k * 60, 98 + 9 * k * k, 48 - 38 * abs(k) ** 2.4, 8 - 2 * abs(k)) for k in (-1, -.8, -.5, -.2, .2, .5, .8, 1)]
    m.tube(lip, SKIN_L, 6)
    m.ball((128, 100, 8), (50, 9, 40), MAW, 9, 3)
    for i in range(9):
        k = (i - 4) / 4
        fang(m, 128 + k * 50, 103 + 8 * k * k, 48 - 34 * abs(k) ** 2.4, 9.6, (24, 13, 20, 12, 15, 12, 20, 13, 24)[i], CLAW, 7)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(8), 84, 48), (4, 3.4, 3), SCALE, 6, 3)  # nostrils
        m.ball((X(EX), EY, EZ - 20), (24, 24, 22), SKIN, 9, 4)
        m.ball((X(EX), EY, EZ - 7), (20.6, 20.6, 10), SOCKET, 9, 3)
    # A crest of spines and web over his crown, broad enough to show from the front.
    f = lambda t: 80 - 26 * abs(t - .5)
    web(m, *fan((128, 82, -26), -74, 74, 40, f, 12), FIN, FIN_L, 5, 0.2)
    for i in range(0, 13, 2):
        a = math.radians(-74 + 148 * i / 12)
        r = f(i / 12) + 6
        m.tube([(128 + math.sin(a) * 40, 82 - math.cos(a) * 40, -24, 4), (128 + math.sin(a) * r, 82 - math.cos(a) * r, -26, 1.6)], RAY, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'fin_{n}')
        g = lambda t: 54 - 16 * abs(t - .4)
        web(m, *fan((128 + s * 56, 96, -8), s * 52, s * 122, 6, g, 6), FIN, FIN_L, 5, 0.22)
        for i in (0, 2, 4, 6):
            a = math.radians(s * (52 + 70 * i / 6))
            r = g(i / 6) + 5
            m.tube([(128 + s * 56 + math.sin(a) * 6, 96 - math.cos(a) * 6, -5, 3.6), (128 + s * 56 + math.sin(a) * r, 96 - math.cos(a) * r, -8, 1.5)], RAY, 4)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(EX), EY, EZ), (18, 18, 10), IRIS, 11, 5)
        m.ball((X(EX - 5), EY + 2, EZ + 8), (6, 9, 3.4), INK, 8, 4)
        m.ball((X(EX - 5) - 2.4, EY - 3, EZ + 11), 2.3, WHITE, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        px, pz = 128 + s * EX, EZ + 1 - BACK
        m.ball((px, EY, pz), (18, 18, 9), '#fffbe6', 9, 4)
        pts = []
        for i in range(10):
            a, k = i / 9 * math.pi * 4.2, 17.5 * (0.1 + 0.74 * i / 9)
            pts.append((px + math.sin(a) * k, EY - math.cos(a) * k, pz + 9 * math.sqrt(max(0.05, 1 - (k / 17.5) ** 2)) + 0.6, 2))
        m.tube(pts, '#3a3a58', 3)
    for s, n in ((-1, 'lid_l'), (1, 'lid_r')):
        m.part(n)  # a horny brow, low at the nose, never over the pupil
        X = lambda d: 128 + s * d
        m.tube([(X(10), 48, EZ + 10, 5.6), (X(24), 38, EZ + 13, 7.6), (X(40), 33, EZ + 6, 7.2), (X(53), 38, EZ - 6, 4.2)], SCALE, 7)
    m.part('lure')
    m.tube(spline([(128, 44, 22, 8), (132, 24, 34, 6), (150, 12, 48, 5), (176, 12, 58, 4.4), (196, 24, 62, 4)], 8), STALK, 7)
    m.part('bulb')
    m.tube([(196, 24, 62, 6.4), (198, 33, 62, 8.6)], BRASS, 9)
    m.ball((199, 48, 62), (15.5, 17, 15.5), BULB, 10, 6)
    m.ball((194, 42, 74), (5, 6, 4), BULB_LT, 6, 3)


def jaw(m):
    m.part('jaw')
    # Undershot and as broad as his skull: a trough with a pale throat.
    rows = [[(128, 116, -34)]]
    for z, w, y0, y1 in ((-22, 50, 106, 132), (4, 60, 108, 141), (28, 57, 112, 144), (48, 46, 115, 143), (60, 28, 119, 138)):
        rows.append([(128 + math.sin(TAU * j / 14) * w, (y0 + y1) / 2 - math.cos(TAU * j / 14) * (y1 - y0) / 2, z) for j in range(14)])
    rows.append([(128, 129, 64)])
    m.rings(rows, lambda i, j: BELLY if 4 <= j <= 9 else SKIN)
    m.ball((128, 113, 12), (49, 8, 42), MAW, 9, 3)
    m.tube([(128 + k * 54, 116 - 7 * k * k, 53 - 40 * abs(k) ** 2.4, 5.4) for k in (-1, -.8, -.5, -.2, .2, .5, .8, 1)], GUM, 4)
    for i in range(8):
        k = (i - 3.5) / 3.5
        fang(m, 128 + k * 49, 115 - 6 * k * k, 56 - 38 * abs(k) ** 2.4, 9.6, -(27, 15, 22, 13, 13, 22, 15, 27)[i], CLAW, 7)
    m.part('tongue')
    m.tube([(128, 112, -4, 16), (128, 108, 22, 21), (128, 111, 42, 16)], TONGUE, 8, .42)


def limbs(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.tube([(*a, 13), (*b, 10)], SKIN, 8)
        m.part(f'fore_{n}')
        m.tube([(*b, 10.4), (*c, 9)], SKIN_D, 8)
        m.ball((c[0], c[1] - 4, c[2] + 2), (13, 12, 10), SKIN, 8, 4)
        web(m, *fan((c[0], c[1] - 4, c[2] + 4), -52, 52, 8, lambda t: 21, 3), FIN, FIN_L, 3)
        for d in (-48, -16, 16, 48):
            q = math.radians(d)
            e = (c[0] + math.sin(q) * 23, c[1] - 4 - math.cos(q) * 23, c[2] + 6)
            m.tube([(c[0] + math.sin(q) * 6, c[1] - 4 - math.cos(q) * 6, c[2] + 5, 4.6), (*e, 3.8)], SKIN_D, 4)
            spike(m, e, (e[0] + math.sin(q) * 12, e[1] - math.cos(q) * 12, e[2] + 5), 3.8, CLAW, 4)
        a, c = BONES[f'thigh_{n}'][0], BONES[f'foot_{n}'][0]
        m.part(f'thigh_{n}')
        m.tube([(a[0] + s * 2, a[1] - 2, a[2], 21), (*BONES[f'thigh_{n}'][1], 19), (*c, 13)], SKIN, 9)
        m.part(f'foot_{n}')
        m.ball((c[0], c[1] + 3, c[2] + 6), (17, 11, 18), SKIN_D, 8, 4)
        r, t = [], []
        for i in range(7):  # a webbed foot, flat on the sand
            q = math.radians((i - 3) * 19 + s * 8)
            r.append((c[0] + math.sin(q) * 8, c[1] + 6, c[2] + 8 + math.cos(q) * 6))
            k = 41 if i % 2 else 33
            t.append((c[0] + math.sin(q) * k, c[1] + 11, c[2] + 8 + math.cos(q) * k))
        web(m, r, t, FIN, FIN_L, 6)
        for i in (1, 3, 5):
            m.tube([(*r[i], 5), (*t[i], 4)], SKIN_D, 4)
            m.ball((t[i][0], t[i][1], t[i][2] + 2), (4, 4, 6), CLAW, 4, 2)


def tail(m):
    a, b, c = BONES['tail'][0], BONES['tail_b'][0], BONES['tail_b'][1]
    m.part('tail')
    m.tube([(124, 188, -24, 27), (*a, 25), (86, 202, -54, 18), (*b, 13)], SKIN, 9)
    m.part('tail_b')
    m.tube([(*b, 13.4), (*c, 9)], SKIN_D, 8)
    g = lambda t: 58 - 26 * (1 - abs(2 * t - 1))
    web(m, *fan((34, 191, -74), -150, 14, 8, g, 8), FIN, FIN_L, 5, 0.12)
    for i in (0, 2, 4, 6, 8):
        q = math.radians(-150 + 164 * i / 8)
        r = g(i / 8) + 4
        m.tube([(34 + math.sin(q) * 8, 191 - math.cos(q) * 8, -71, 3.6), (34 + math.sin(q) * r, 191 - math.cos(q) * r, -73, 1.6)], RAY, 4)


def build():
    m = BossModel('gloom_rig')
    body(m)
    head(m)
    jaw(m)
    limbs(m)
    tail(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The yellow eyes slip back into their sockets, the spirals come out, the brows go up in the middle, the lamp hangs.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), lid_l=(0, -40, 0, 0, 0, 3), lid_r=(0, 40, 0, 0, 0, 3), jaw=(8, 0, 0), lure=(6, 6, 0))


def squat(a, side=0.0):
    """Knees bent `a` degrees, his feet where they were."""
    down = 30 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), foot_l=(a, 0, 0), thigh_r=(-a, side * 1.6, 0), foot_r=(a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    wag = lambda p, k=1.0: dict(tail=(0, f(p, 6 * k), f(p, 14 * k)), tail_b=(0, f(p, 9 * k, -.14), f(p, 22 * k, -.14)))
    lamp = lambda p, k=1.0: dict(lure=(f(p, 5 * k, .1), f(p, 7 * k), 0), bulb=(f(p, 14 * k, -.1), f(p, 18 * k, -.2), 0))
    gill = lambda p, k=1.0: dict(fin_l=(0, f(p, 12 * k), f(p, 14 * k, .1)), fin_r=(0, -f(p, 12 * k), -f(p, 14 * k, .1)))

    def idle(p):
        # Gulping: his jaw works, his gills fan, his fingers itch, and he watches his own lamp swing.
        look = f(p, 1, -.2)
        return over(squat(9 + f(2 * p, 4), f(p, 3)), wag(p), lamp(p, 1.4), gill(2 * p), dict(
            chest=(f(2 * p, 2), f(p, -3), f(p, 5, .1)), head=(-2 - 3 * f(2 * p, 1, .1), f(p, 4, .2), 9 * look), jaw=(7 + 6 * f(2 * p, 1, .3), 0, 0), tongue=(f(2 * p, 5), 0, f(p, 8)),
            lid_l=(0, 5 * f(2 * p, 1), 0), lid_r=(0, -5 * f(2 * p, 1, .3), 0), arm_l=(f(2 * p, 6), 6 + f(p, 6), 0), fore_l=(f(2 * p, 12, .2), 0, f(p, 10)), arm_r=(f(2 * p, 6, .5), -6 + f(p, 6), 0), fore_r=(f(2 * p, 12, .7), 0, f(p, 10, .3))))

    def gloat(p):
        # A great wet belly laugh, his lamp jigging.
        q, w = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(8), wag(p, 1.6), lamp(2 * p, 1.6), gill(2 * p, 1.6), dict(
            hips=(0, 6 * w, 0, 4 * w, 0, 3 * q), chest=(-6 - 3 * q, -5 * w, 0), head=(-3 - 8 * q, 0, 8 * w), jaw=(12 + 14 * q, 0, 0), tongue=(-12 * q, 0, f(p, 10)),
            arm_l=(-10, 6 + 18 * q, 0), fore_l=(-30 * q, 0, 0), arm_r=(-10, -6 - 18 * q, 0), fore_r=(-30 * q, 0, 0), lid_l=(0, 9, 0), lid_r=(0, -9, 0)))
    # He casts his lamp like a fishing rod: right back over his shoulder, the maw wide open.
    cocked = over(squat(12), dict(hips=(-4, 0, 0, 0, 3, 0), chest=(-12, 5, 10), head=(-8, 0, 0), jaw=(30, 0, 0), tongue=(-16, 0, 0), lure=(-46, -16, 0), bulb=(-50, 0, 0), lid_l=(0, 10, 0), lid_r=(0, -10, 0),
                                  arm_l=(-34, 26, 0), fore_l=(-20, 0, 0), arm_r=(-34, -26, 0), fore_r=(-20, 0, 0), fin_l=(0, 26, 0), fin_r=(0, -26, 0), tail=(0, 14, 14), tail_b=(0, 14, 20)))
    shake = lambda k: over(cocked, dict(chest=(0, 2 * k, 0), head=(2 * k, 3 * k, 4 * k), jaw=(-5 * k, 0, 0), tongue=(6 * k, 0, 9 * k), bulb=(0, 20 * k, 0), arm_l=(0, 9 * k, 0), arm_r=(0, 9 * k, 0), fin_l=(0, 14 * k, 0), fin_r=(0, 14 * k, 0), tail_b=(0, 0, 18 * k)))
    gather = over(squat(30), dict(chest=(16, 0, 0), head=(8, 0, 0), jaw=(-3, 0, 0), arm_l=(10, 0, 0), arm_r=(10, 0, 0), lid_l=(0, 8, 0), lid_r=(0, -8, 0), lure=(14, 0, 0), fin_l=(0, -20, 0), fin_r=(0, 20, 0), tail=(0, -8, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    fling = over(squat(18), dict(hips=(6, 0, 0, 0, -8, -1), chest=(24, 0, -6), head=(2, 0, 0), jaw=(26, 0, 0), tongue=(14, 0, 0), lure=(34, -12, 0), bulb=(60, 0, 0), arm_l=(40, 14, 0), arm_r=(40, -14, 0), fore_l=(30, 0, 0), fore_r=(30, 0, 0),
                                 lid_l=(0, 10, 0), lid_r=(0, -10, 0), fin_l=(0, -26, 0), fin_r=(0, 26, 0), tail=(0, 18, 0), tail_b=(0, 22, 0)))
    after = over(squat(20), dict(chest=(12, 0, 0), head=(4, 0, 0), jaw=(8, 0, 0), arm_l=(10, 0, 0), arm_r=(10, 0, 0), lure=(16, 0, 0), bulb=(-20, 0, 0), tail=(0, -8, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0), bulb=(20, 0, 0)))), (10, after), (15, {})])
    limp = dict(arm_l=(20, -10, 0), fore_l=(40, 0, 0), arm_r=(20, 10, 0), fore_r=(40, 0, 0), tail=(0, -14, 0), tail_b=(0, -26, 0), fin_l=(0, -40, 0), fin_r=(0, 40, 0))
    knock = over(DAZE, dict(hips=(-6, 0, 0, 0, 4, 1), chest=(-18, -8, 10), head=(-16, 10, 12), jaw=(22, 0, 0), tongue=(-26, 0, 16), lure=(-40, -20, 0), bulb=(-60, 0, 0), arm_l=(-20, 30, 0), fore_l=(-20, 0, 0), arm_r=(-20, -26, 0), fore_r=(-20, 0, 0),
                            fin_l=(0, 34, 0), fin_r=(0, -34, 0), thigh_l=(-26, 6, 0), foot_l=(-10, 0, 0), thigh_r=(-8, -8, 0), tail=(0, -20, 0), tail_b=(0, -30, 0)))
    buckle = over(DAZE, squat(24), limp, dict(chest=(12, 6, -6), head=(6, -6, -6), lure=(20, 10, 0), bulb=(50, 0, 0)))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, squat(8), dict(head=(-6, 0, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # His head goes round after his lamp and the rest of him follows it.
        return over(DAZE, limp, squat(16 + f(2 * p, 6), f(p, 4)), lamp(p, 1.5), dict(
            chest=(8 + f(p, 6, .25), f(p, 8), f(p, 6)), head=(-4 + f(p, 8, .3), f(p, 12, .05), f(p, 12, .1)), jaw=(5 + f(2 * p, 5), 0, 0), tongue=(10 + f(2 * p, 7), 0, 8 + f(p, 14)), arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0), fin_l=(0, f(p, 12), 0), fin_r=(0, f(p, 12), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, limp, dict(
        hips=(-6, 0, 0, 0, -6, -13 + up), thigh_l=(-74 + k, 26, 0), foot_l=(-6, 0, 0), thigh_r=(-70 + k, -28, 0), foot_r=(-6, 0, 0), chest=(6 + k, 5, 0), head=(6 + k, 14, 8), jaw=(3, 0, 0), tongue=(14, 0, 12), lure=(16, 14, 0), bulb=(20 + k, 0, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-12, -14, 16), head=(-14, -14, 14), jaw=(12, 0, 0), lure=(-10, 30, 0), bulb=(0, 50, 0), arm_l=(0, 26, 0), arm_r=(0, -34, 0), thigh_l=(-40, 10, 0), foot_l=(10, 0, 0), thigh_r=(4, -8, 0), tail=(0, 14, 0), tail_b=(0, 20, 0)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, sat(12, 1)), (19, over(sat(-12, 3), dict(head=(-14, 0, 0)))), (23, sat(6)), (28, sat(-2)), (34, sat())])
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
    ends(build, BONES, clips(), 'gloom_rig')
