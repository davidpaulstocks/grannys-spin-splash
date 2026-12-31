"""Roadhog Rev, the Car's villain: a black muscle car up on his own two burly legs, bare arms through torn wings and a grin the width of his bumper
(docs/WORLD_CAR_2026-12-30.md). Drawn over his painting (public/sprites/visitors/rev_idle.webp). His bonnet is his upper jaw: it flies up on its
hinge at the windscreen; fire waits inside his exhaust stacks. Run: blender -b --python rev_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402

PAINT, PAINT_D, PAINT_L, TRIM = '#454a6b~wet', '#30344f~wet', '#646b94~wet', '#262a40'
CHROME, CHROME_D, CHROME_L = '#b9c3d2', '#8390a6', '#e6ecf4'
SKIN, SKIN_D, GLOVES, GLOVES_D = '#eba87c', '#cf8760', '#6b4a3a~leather', '#4e3429~leather'
JEANS, JEANS_D, BOOT, SOLE = '#4c5f86', '#394968', '#9a623a~leather', '#5a3b2a'
MAW, GUM, TEETH, TONGUE = '#4a1420', '#9c3a48', '#fff3d6', '#e8707c'
LAMP, FIRE, FIRE_L, GLASS_ = '#ffe27a', '#ff7a2e', '#ffd84a', '#b9dcec~wet'
BRASS = '#eab84e~gold'
#: How far the dizzy eyes wait inside the wings, px.
BACK = 27
#: Where the headlights stand.
EX, EY, EZ = 61, 110, 66
BONES = {
    'hips': ((128, 178, -14), (128, 166, -14), None),
    'chest': ((128, 172, -14), (128, 110, -14), 'hips'),
    'head': ((128, 98, -8), (128, 96, 50), 'chest'),
    'jaw': ((128, 158, 6), (128, 164, 60), 'chest'),
    'tongue': ((128, 158, 20), (128, 156, 60), 'jaw'),
    'ok': ((128, 110, 50), (128, 100, 50), 'head'),
    'lid_l': ((66, 96, 70), (50, 90, 70), 'head'),
    'lid_r': ((190, 96, 70), (206, 90, 70), 'head'),
    'daze': ((128, 110, 30), (128, 100, 30), 'head'),
    'blower': ((128, 92, 24), (128, 60, 24), 'head'),
    'horn': ((196, 80, -10), (226, 70, 4), 'chest'),
    'fire': ((128, 80, -34), (128, 50, -34), 'chest'),
    'wheels': ((128, 158, 6), (160, 158, 6), 'chest'),
    'arm_l': ((46, 134, 26), (20, 158, 30), 'chest'),
    'fore_l': ((20, 158, 30), (32, 188, 50), 'arm_l'),
    'arm_r': ((210, 134, 26), (236, 158, 30), 'chest'),
    'fore_r': ((236, 158, 30), (224, 188, 50), 'arm_r'),
    'thigh_l': ((98, 176, -10), (88, 202, 0), 'hips'),
    'shin_l': ((88, 202, 0), (82, 236, -6), 'thigh_l'),
    'thigh_r': ((158, 176, -10), (168, 202, 0), 'hips'),
    'shin_r': ((168, 202, 0), (174, 236, -6), 'thigh_r'),
}


def prism(m, side, half, colour, bevel=3, pinch=None):
    """A side outline of (y, z) pulled across the car, `half` wide each way (or one half-width a point)."""
    n = len(side)
    w = half if isinstance(half, (list, tuple)) else [half] * n
    v = [(128 - k, y, z) for (y, z), k in zip(side, w)] + [(128 + k, y, z) for (y, z), k in zip(side, w)]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    m.solid(v, f, colour, bevel)


def wheel(m, s, x, y, z, r, wide, fine=True):
    a = lambda d: 128 + s * (x + d)
    rows = [(a(-wide / 2), 0), (a(-wide / 2), r * .8), (a(-wide / 2 + 3), r), (a(wide / 2 - 3), r), (a(wide / 2), r * .82), (a(wide / 2 - 2), r * .62), (a(wide / 2 - 2), 0)]
    m.side_lathe(y, rows[::s], TRIM, 11 if fine else 8, z)
    if not fine:
        return
    hub = [(a(wide / 2 - 3), 0), (a(wide / 2 - 3), r * .6), (a(wide / 2 + 1), r * .55), (a(wide / 2 - 1), r * .24), (a(wide / 2 + 3), 0)]
    m.side_lathe(y, hub[::s], CHROME, 7, z)
    for k in range(4):
        t = 2 * math.pi * k / 4
        m.ball((a(wide / 2 + .6), y + math.cos(t) * r * .4, z + math.sin(t) * r * .4), (1.6, r * .12, r * .12), TRIM, 4, 2)


def body(m):
    m.part('chest')
    # The car behind the bonnet: sills, boot, a dark throat, the cabin with its glass, the back wheels.
    prism(m, [(104, -6), (170, -4), (172, -92), (150, -104), (98, -104), (92, -92)], 80, PAINT, 5)
    m.box((128, 136, 8), (138, 56, 34), MAW, 0)
    for s in (-1, 1):
        m.box((128 + s * 74, 126, 16), (14, 40, 44), PAINT_D, 0)
    cab = [(96, -2), (45, -30), (45, -70), (94, -100)]
    prism(m, cab, [70, 53, 51, 68], PAINT, 3)
    prism(m, [(46, -26), (37, -32), (36, -68), (46, -74)], [55, 48, 47, 54], PAINT_L, 3)
    at = lambda u, k: (128 + u * (68 - 16 * k), 92 - 43 * k, 0.6 - 26.5 * k)
    m.raw([at(-.88, .08), at(.88, .08), at(.86, .9), at(-.86, .9)], [(0, 1, 2, 3)], GLASS_, False)
    for u in (-.55, -.32):
        m.raw([tuple(p + q for p, q in zip(at(u + a, k), (0, 0, .7))) for a, k in ((0, .14), (.13 if u < -.5 else .07, .14), (.36 if u < -.5 else .3, .84), (.23, .84))], [(0, 1, 2, 3)], WHITE, False)
    for s in (-1, 1):
        side = [(66.5, 88, -12), (54, 52, -34), (53, 52, -64), (65.5, 88, -88)]
        m.raw([(128 + s * (x + 2.4), y, z) for x, y, z in side], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], GLASS_, False)
        wheel(m, s, 74, 152, -74, 25, 20, False)
        # A door mirror, a chrome strip, an exhaust stack with its heat shield.
        m.box((128 + s * 84, 92, -4), (17, 12, 9), CHROME, 1.5)
        m.tube([(128 + s * 68, 98, -4, 2.6), (128 + s * 80, 94, -5, 2.6)], CHROME_D, 5)
        m.tube([(128 + s * 78, 150, -44, 9), (128 + s * 92, 138, -40, 9), (128 + s * 94, 116, -36, 9), (128 + s * 94, 64, -34, 9)], CHROME, 7)
        m.lathe(128 + s * 94, [(66, 9.5), (50, 11.5), (51, 8), (70, 7)], CHROME_L, 8, -34)
        for k in range(3):
            m.box((128 + s * 94, 84 + k * 11, -24.6), (9, 3.4, 3), TRIM, 0)
    m.part('wheels')
    for s in (-1, 1):
        wheel(m, s, 74, 160, 8, 24, 20)
    m.part('fire')
    # Two tongues of fire, sunk in the stacks till he loses his temper.
    for s in (-1, 1):
        x = 128 + s * 94
        m.lathe(x, [(78, 0), (90, 6.4), (108, 6), (112, 0)], FIRE, 6, -34)
        m.tube([(x - 3, 96, -31, 4), (x - 4, 82, -30, 3), (x - 6, 72, -30, .8)], FIRE_L, 3)
    m.part('horn')
    # The bulb horn on his wing.
    m.turned((214, 80, 0), (1, -0.16, 0.5), [(-18, 0), (-18, 3), (0, 4), (10, 7), (18, 15.5), (12, 5), (12, 0)], BRASS, 8)
    m.ball((194, 83, -11), (10, 10, 10), TRIM, 7, 4)
    m.tube([(200, 82, -7, 3), (200, 98, -8, 3)], BRASS, 5)


def grin(k):
    return 11 * k * k


def head(m):
    m.part('head')
    # Bonnet, wings and grille: the upper jaw.
    prism(m, [(136, 58), (101, 62), (95, 52), (88, -2), (98, -8), (128, 30)], [60, 64, 64, 66, 66, 60], lambda n: GUM if n[1] < -.4 else PAINT, 4)
    m.box((128, 91, 20), (30, 6, 66), PAINT_L, 2, (7, 0, 0))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(63), 110, 44, 22), (X(65), 106, 16, 20), (X(66), 104, -4, 17)], PAINT, 10)
        m.tube([(X(EX - 14), 90, 58, 3), (X(EX), 86, 54, 3.4), (X(EX + 12), 88, 46, 3)], PAINT_L, 3)
        # The headlamp's chrome bowl and the indicator under it.
        ring = [(X(EX) + math.cos(a) * 18.5, EY + math.sin(a) * 18.5, EZ - 3 - 4 * max(0, s * math.cos(a)), 3.6) for a in (2 * math.pi * j / 11 for j in range(11))]
        m.tube(ring, CHROME, 4, 1.0, True)
        m.ball((X(73), 136, 48), (7, 7, 6), '#ff9a3c~wet', 6, 3)
    m.box((128, 112, 61), (76, 25, 6), TRIM, 2)
    for k in range(4):
        m.box((128, 104.4 + k * 5.4, 65), (70, 2.4, 3), CHROME, 0)
    m.box((128, 112, 66), (5, 26, 5), CHROME_L, 1)
    frame = [(90, 100, 64, 2.6), (166, 100, 64, 2.6), (166, 125, 64, 2.6), (90, 125, 64, 2.6)]
    m.tube(frame, CHROME, 5, 1.0, True)
    lip = [(128 + k * 55, 136 - grin(k), 61 + 6 * (1 - k * k), 4.6) for k in (-1, -.66, -.25, .25, .66, 1)]
    m.tube(lip, CHROME, 5)
    for i in range(10):
        k = (i - 4.5) / 4.8
        fang(m, 128 + k * 51, 137 - grin(k), 62 + 3 * (1 - k * k), 10.8, 18 - 5 * abs(k) + (4 if i in (2, 7) else 0), TEETH, 6)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(EX), EY, EZ), (16, 16, 9), LAMP, 10, 4)
        m.ball((X(EX - 4), EY + 3, EZ + 7.6), (5, 6.4, 2.6), INK, 7, 3)
        m.ball((X(EX - 4) - 1.8, EY, EZ + 10), 1.8, WHITE, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        px, pz = 128 + s * EX, EZ + 1 - BACK
        m.ball((px, EY, pz), (16, 16, 8), '#fff6cf', 9, 3)
        pts = []
        for i in range(12):
            a, k = i / 11 * math.pi * 4.2, 16 * (0.1 + 0.74 * i / 11)
            pts.append((px + math.sin(a) * k, EY - math.cos(a) * k, pz + 8 * math.sqrt(max(0.05, 1 - (k / 16) ** 2)) + 0.6, 1.8))
        m.tube(pts, '#8a5a1e', 3)
    for s, n in ((-1, 'lid_l'), (1, 'lid_r')):
        # His scowl: the bodywork folded down over the lamps.
        m.part(n)
        X = lambda d: 128 + s * d
        m.plate([(X(40), 108, 77), (X(40), 98, 77), (X(60), 88, 77), (X(82), 84, 70), (X(82), 92, 70), (X(62), 98, 77)][::s], 13, PAINT_D, 0)
    m.part('blower')
    # The supercharger through his bonnet: belts, a ribbed drum and the scoop with three throats.
    m.box((128, 82, 22), (50, 15, 34), CHROME_D, 0)
    for k in range(5):
        m.box((108 + k * 10, 82, 39.6), (4, 13, 3), CHROME_L, 0)
    m.box((128, 63, 22), (66, 23, 40), CHROME, 6)
    m.box((128, 63, 42), (57, 15, 3), CHROME_L, 0)
    for k in (-1, 0, 1):
        m.disc([(128 + k * 18 + math.cos(t) * 7.4, 63 + math.sin(t) * 6, 44) for t in (math.pi * j / 5 for j in range(10))], INK)
    m.side_lathe(80, [(98, 0), (98, 8), (103, 8), (103, 0)], CHROME_L, 9, 30)


def jaw(m):
    m.part('jaw')
    prism(m, [(152, 56), (170, 58), (172, 6), (156, 4)], 66, lambda n: GUM if n[1] > .6 else PAINT_D, 3)
    lip = [(128 + k * 55, 152 - grin(k) * 1.15, 61 + 6 * (1 - k * k), 4.4) for k in (-1, -.66, -.25, .25, .66, 1)]
    m.tube(lip, CHROME, 5)
    for i in range(9):
        k = (i - 4) / 4.4
        fang(m, 128 + k * 50, 151 - grin(k) * 1.15, 65 - 2 * k * k, 10.6, -13 + 4 * abs(k), TEETH, 6)
    # The bumper: one heavy chrome bar round his chin.
    bar = [(128 + k * 82, 165 - 3 * abs(k), 70 - 26 * abs(k) ** 3, 8.6) for k in (-1, -.8, -.45, 0, .45, .8, 1)]
    m.tube(bar, CHROME, 7)
    m.tube([(x, y - 4, z + 6.4, 1.8) for x, y, z, _ in bar[1:-1]], CHROME_L, 3)
    for s in (-1, 1):
        m.box((128 + s * 34, 164, 77), (9, 22, 8), CHROME_L, 0)
    m.box((128, 169, 79), (38, 13, 3), '#ffe9a8', 0)
    m.strip((114, 169, 80.6), (142, 169, 80.6), 4, TRIM, .6)
    m.part('tongue')
    m.tube([(128, 156, 14, 18), (128, 151, 36, 20), (128, 151, 52, 15)], TONGUE, 8, .55)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        # Torn metal round the shoulder, a bare biceps.
        for j in range(7):
            t = 2 * math.pi * j / 7
            y, z = a[1] + math.cos(t) * 14, a[2] + math.sin(t) * 14
            m.raw([(a[0] + s * 2, y + math.sin(t) * 6, z - math.cos(t) * 6), (a[0] + s * 2, y - math.sin(t) * 6, z + math.cos(t) * 6), (a[0] + s * 10, a[1] + math.cos(t) * 19, a[2] + math.sin(t) * 19), (a[0] - s * 4, y, z)],
                  [(0, 1, 2), (0, 3, 1), (1, 3, 2), (2, 3, 0)], PAINT_L)
        q = [(p + r) / 2 for p, r in zip(a, b)]
        m.tube([(a[0] - s * 6, a[1] - 2, a[2], 11), (q[0], q[1] - 2, q[2], 15.5), (*b, 10.5)], SKIN, 9)
        m.ball(b, (10.6, 10.6, 10.6), SKIN_D, 7, 4)
        m.part(f'fore_{n}')
        e, w = Vector(b), Vector(c) - Vector(b)
        m.tube([(*(e + w * .1), 9.5), (*(e + w * .4), 13.5), (*(e + w * .8), 11)], SKIN, 8)
        m.tube([(*(e + w * .66), 14.5), (*(e + w * .96), 12.6)], GLOVES_D, 8)
        h = e + w * 1.2
        m.ball(tuple(h), (15.5, 14.5, 15), GLOVES, 8, 5)
        for k in range(4):
            m.ball((h.x - 9 + k * 6, h.y + 6, h.z + 11), (4.2, 6.8, 5), GLOVES_D, 5, 3)
        m.ball((h.x - s * 13, h.y - 1, h.z + 7), (5, 8, 5.4), GLOVES, 4, 3)


def legs(m):
    m.part('hips')
    m.box((128, 178, -14), (78, 16, 46), JEANS_D, 6)
    m.box((128, 173, -14), (82, 6, 50), GLOVES_D, 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*a, 17), (*[(p + q) / 2 for p, q in zip(a, b)], 17), (*b, 13.5)], JEANS, 8)
        m.ball((b[0], b[1], b[2] + 7), (8, 7, 8), SKIN, 6, 4)
        m.part(f'shin_{n}')
        m.tube([(*b, 13.4), ((b[0] + c[0]) / 2, 214, -3, 14.4)], JEANS_D, 8)
        x, y, z = c
        m.tube([(x, 213, z + 2, 16.5), (x, 230, z + 2, 15)], BOOT, 8)
        m.ball((x + s * 3, y - 3, z + 15), (18, 13, 27), BOOT, 8, 4)
        m.box((x + s * 3, y + 7, z + 14), (35, 7, 54), SOLE, 0)
        for k in range(3):
            m.strip((x - 8, 212 + k * 7, z + 18.5 + k * 3), (x + 8, 212 + k * 7, z + 18.5 + k * 3), 2.4, '#f0d9a8', 1)


def build():
    m = BossModel('rev_rig')
    body(m)
    head(m)
    jaw(m)
    arms(m)
    legs(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The lamps gone round and round: the good ones slip inside the wings, the spirals come forward, the scowl lifts off.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), lid_l=(0, -44, 0, 0, 0, 3), lid_r=(0, 44, 0, 0, 0, 3), jaw=(9, 0, 0))
#: Fire out of the stacks, this high.
FLAME = lambda k: dict(fire=(0, 0, 0, 0, 0, 23 * k))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the boots where they were."""
    down = 60 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.6, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # Ticking over: the whole car shivers on its springs, the blower bounces, he rolls his shoulders and cracks a fist into his glove.
        rev = max(0.0, f(p, 1, -.2)) ** 2
        jig = f(7 * p, 1)
        smack = max(0.0, f(2 * p, 1, .1))
        return over(squat(6 + f(2 * p, 3), f(p, 3)), dict(
            chest=(f(2 * p, 1.6) - 5 * rev, f(p, -3.4) + .7 * jig, f(p, 7, .1)), head=(-1.5 - 5 * rev + .6 * jig, 0, 0), jaw=(2 + 6 * rev, 0, 0), blower=(1.5 * jig, 2 * f(7 * p, 1, .25), 0, 0, 0, .5 * jig + rev),
            lid_l=(0, 5 * f(2 * p, 1), 0), lid_r=(0, -5 * f(2 * p, 1, .3), 0), horn=(0, f(4 * p, 4), 0), tongue=(f(2 * p, 4), 0, f(p, 5)),
            arm_l=(-14, -8 + 12 * smack, -10), fore_l=(-60, 0, 26 + 16 * smack), arm_r=(-14, 8 - 12 * smack, 10), fore_r=(-60, 0, -26 - 16 * smack)), FLAME(.55 * rev))

    def gloat(p):
        # Bonnet clapping with laughter, fists pumping, honking his own horn.
        q = abs(math.sin(p * 4 * math.pi))
        return over(squat(15 - 12 * q, f(p, 4)), FLAME(.5 + .4 * q), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-8 + 7 * q, f(p, -6), 0), head=(-5 - 22 * q, 0, 0), jaw=(4 + 12 * q, 0, 0), tongue=(-10 * q, 0, f(p, 10)), blower=(0, 0, 0, 0, 0, 2 * q), horn=(0, -26 * q, 0),
            wheels=(-360 * p, 0, 0), arm_l=(0, 62 - 26 * q, 0), fore_l=(-20, 84, 0), arm_r=(0, -62 + 26 * q, 0), fore_r=(-20, -84, 0)))
    plant = dict(thigh_l=(0, 14, 0), shin_l=(0, 2, 0), thigh_r=(0, -14, 0), shin_r=(0, -2, 0), hips=(0, 0, 0, 0, 0, -1.4))
    # Reared up as he is painted: fists over his roof, the maw wide, the stacks alight.
    cocked = over(plant, FLAME(1), dict(chest=(-9, 0, 9), head=(-31, 0, 0), jaw=(20, 0, 0), tongue=(-10, 0, 0), lid_l=(0, 9, 0), lid_r=(0, -9, 0), blower=(-6, 0, 0, 0, 0, 1.5),
                                        arm_l=(0, 104, 0), fore_l=(0, 62, 0), arm_r=(0, -78, 0), fore_r=(0, -80, 0)))
    shake = lambda k, d: over(cocked, dict(chest=(0, 2.2 * k, 0), head=(3 * k, 0, 0), jaw=(-3 * k, 0, 0), arm_l=(0, 5 * k, 0), arm_r=(0, 5 * k, 0), fore_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), tongue=(0, 0, 9 * k), blower=(0, 5 * k, 0),
                                           wheels=(-d, 0, 0), fire=(0, 0, 0, 0, 0, 2 * k)))
    gather = over(squat(28), dict(chest=(17, 0, -8), head=(4, 0, 0), arm_l=(24, 14, 0), fore_l=(-20, -10, 0), arm_r=(24, -14, 0), fore_r=(-20, 10, 0), lid_l=(0, 8, 0), lid_r=(0, -8, 0)), FLAME(.2))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1, 160)), (13, shake(-1, 300)), (16, shake(1, 440)), (20, shake(-1, 600)), (24, shake(0, 760))])
    fling = over(FLAME(.8), dict(hips=(0, 0, 0, 0, -6, -4), thigh_l=(30, 6, 0), shin_l=(8, 0, 0), thigh_r=(-36, -8, 0), shin_r=(32, 0, 0), chest=(22, 5, -22), head=(-12, 0, 0), jaw=(10, 0, 0), wheels=(-900, 0, 0),
                                 arm_l=(-86, 14, 0), fore_l=(-20, 10, 0), arm_r=(-10, -30, 0), fore_r=(10, 0, 0), lid_l=(0, 10, 0), lid_r=(0, -10, 0), blower=(12, 0, 0)))
    after = over(squat(12), FLAME(.3), dict(chest=(10, 0, -8), head=(3, 0, 0), arm_l=(-14, 12, 0), arm_r=(6, -12, 0), jaw=(3, 0, 0), wheels=(-1000, 0, 0)))
    throw = once(15, [(0, shake(0, 760)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0)))), (10, after), (15, dict(wheels=(-1080, 0, 0)))])
    knock = over(DAZE, dict(hips=(0, 0, 0, 0, 4, 1), chest=(-20, -8, 12), head=(-34, 0, 0), jaw=(14, 0, 0), tongue=(-24, 0, 14), blower=(-14, 8, 0, 0, 0, 6), horn=(0, -40, 0), arm_l=(10, 66, 0), fore_l=(0, 40, 0), arm_r=(10, -62, 0), fore_r=(0, -40, 0),
                            thigh_l=(-24, 8, 0), shin_l=(18, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(10, 6, -6), head=(3, 0, 0), arm_l=(20, 6, 0), arm_r=(20, -6, 0), blower=(8, 0, 0)))
    limp = dict(arm_l=(8, -22, 0), fore_l=(20, 14, 0), arm_r=(8, 22, 0), fore_r=(20, -14, 0))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, squat(8), dict(head=(-6, 0, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # Soaked and stalling: knees going, arms swinging, bonnet not shut, the blower knocking loose.
        return over(DAZE, limp, squat(15 + f(2 * p, 6), f(p, 4)), dict(
            chest=(9 + f(p, 6, .25), f(p, 9), f(p, 6)), head=(-9 + f(p, 6, .3), 0, 0), jaw=(3 + f(2 * p, 4), 0, 0), blower=(f(2 * p, 6), f(p, 12, .2), 0, 0, 0, 1), horn=(0, f(p, 24), 0), tongue=(f(2 * p, 7), 0, f(p, 14)),
            arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-4, 0, 0, 0, -6, -15 + up), thigh_l=(-80 + k, 34, 0), shin_l=(18 - k, 0, 0), thigh_r=(-76 + k, -36, 0), shin_r=(14, 0, 0), chest=(4 + k, 5, 0, 0, 15, 4), head=(-8 + k, 0, 0), jaw=(2, 0, 0), blower=(6 + k, 12, 0, 0, 0, 1),
        horn=(0, 36, 0), arm_l=(12, 6, 0), fore_l=(-20, 20, 0), arm_r=(12, -4, 0), fore_r=(-20, -20, 0), tongue=(6, 0, 12)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -14, 18), head=(-26, 0, 0), jaw=(8, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -70, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), blower=(-10, -10, 0, 0, 0, 5)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, sat(12, 1)), (19, over(sat(-12, 3), dict(head=(-22, 0, 0)))), (23, sat(6)), (28, sat(-2)), (34, sat())])
    return {
        'idle': cycle(56, 2, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, gloat),
    }


if __name__ == '__main__':
    ends(build, BONES, clips(), 'rev_rig')
