"""Baron Boo-Hoo, the villain of the Haunted House: a ragged old spook in a squashed top hat, all chains and self pity
(docs/WORLD_HAUNTED_2026-12-30.md). Drawn over his painting (public/sprites/visitors/boohoo_idle.webp) but facing the eye, with his head made half
of him: his green eyes stand clear above the aim ring, which sits in his wail. Run: blender -b --python boohoo_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from haunted_plan import BRASS, TAU, batbow, fang, spike  # noqa: E402

SHEET, FOLD, SHADE, DEEP = '#f1f8e4', '#cfe6d2', '#a3c9bd', '#5f8f92'
SOCKET, IRIS, IRIS_LT, MAW, TONGUE, TOOTH = '#2c4a5c', '#5fe87a~wet', '#d6ff8a~wet', '#38204a', '#ff86a6~wet', '#fff6dc'
FELT, FELT_DK, BAND, WEB = '#8a4f3a', '#5e3228', '#8b52d6', '#f0eaff'
IRON, IRON_LT, IRON_DK = '#b0683a', '#dd9a5c', '#7c4428'
#: How far the dizzy eyes wait inside his head, px.
BACK = 26
#: Where the eyes stand: half the gap, height, depth.
EX, EY, EZ = 29, 74, 44
BONES = {
    'hips': ((128, 200, -6), (128, 184, -6), None),
    'chest': ((128, 196, -6), (128, 156, -4), 'hips'),
    'head': ((128, 152, -6), (128, 80, 0), 'chest'),
    'jaw': ((128, 126, 10), (128, 138, 60), 'head'),
    'tongue': ((128, 146, 30), (128, 150, 64), 'jaw'),
    'ok': ((128, 74, 40), (128, 62, 40), 'head'),
    'daze': ((128, 74, 20), (128, 62, 20), 'head'),
    'brow_l': ((99, 50, 52), (78, 42, 48), 'head'),
    'brow_r': ((157, 50, 52), (178, 42, 48), 'head'),
    'hat': ((134, 34, -4), (142, 4, -4), 'head'),
    'bow': ((128, 176, 44), (128, 166, 44), 'chest'),
    'arm_l': ((78, 168, 4), (46, 186, 18), 'chest'),
    'fore_l': ((46, 186, 18), (24, 150, 44), 'arm_l'),
    'chain_l': ((30, 158, 40), (30, 196, 42), 'fore_l'),
    'arm_r': ((178, 168, 4), (210, 186, 18), 'chest'),
    'fore_r': ((210, 186, 18), (232, 150, 44), 'arm_r'),
    'chain_r': ((226, 158, 40), (226, 196, 42), 'fore_r'),
    'skirt': ((128, 200, -6), (128, 236, -10), 'hips'),
    'tail': ((128, 222, -10), (96, 244, -18), 'skirt'),
    'tail_b': ((96, 244, -18), (48, 236, -38), 'tail'),
}


def cloth(m, rows, n, colour, z=-6):
    """A hanging cloth: rows of (y, half width, depth, how deep its folds, how torn its hem); closed at both ends."""
    out = [[(128, rows[0][0] - 2, z)]]
    for y, w, d, fold, torn in rows:
        ring = []
        for j in range(n):
            a = TAU * j / n
            k = 1 + fold * math.cos(a * n / 3)
            ring.append((128 + math.sin(a) * w * k, y + torn * (1 if j % 3 == 0 else (-.55 if j % 3 == 1 else .1)), z + math.cos(a) * d * k))
        out.append(ring)
    out.append([(128, rows[-1][0] - 22, z)])
    m.rings(out, colour)


def links(m, pts, r=6.4, thick=2.3):
    """A chain through `pts`, every other link turned on edge."""
    for i, (x, y, z) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], b[2] - a[2])).normalized()
        side = d.cross(Vector((0, 0, 1)))
        side = side.normalized() if side.length > .1 else Vector((1, 0, 0))
        if i % 2:
            side = (side * .35 + d.cross(side) * .95).normalized()
        m.tube([(*(Vector((x, y, z)) + d * math.cos(TAU * j / 6) * r * 1.35 + side * math.sin(TAU * j / 6) * r * .8), thick) for j in range(6)], (IRON, IRON_LT)[i % 2], 3, 1.0, True)


def body(m):
    m.part('hips')
    m.ball((128, 196, -6), (40, 18, 28), FOLD, 8, 3)
    m.part('chest')
    cloth(m, [(140, 34, 26, 0, 0), (158, 52, 34, .02, 0), (180, 55, 37, .05, 0), (206, 58, 38, .09, 7)], 18, lambda i, j: SHADE if j % 3 == 1 and i > 1 else (FOLD if j % 3 == 2 and i > 1 else SHEET))
    # Chained across the chest, corner to corner, and a padlock where they cross.
    f = lambda x: -6 + 41 * math.sqrt(max(.1, 1 - ((x - 128) / 66) ** 2))
    for s in (-1, 1):
        links(m, [(128 + s * (48 - k * 14), 160 + k * 8, f(128 + s * (48 - k * 14))) for k in range(8)], 6.2, 2.3)
    m.box((128, 204, 42), (21, 18, 10), BRASS, 2)
    m.tube([(120, 195, 42, 2.8), (121, 186, 42, 2.8), (135, 186, 42, 2.8), (136, 195, 42, 2.8)], IRON_LT, 5)
    m.ball((128, 203, 48), (3.4, 4.4, 2), INK, 5, 2)
    m.part('bow')
    batbow(m, 128, 176, 49, 1.05)
    m.part('skirt')
    cloth(m, [(192, 50, 32, .04, 0), (208, 57, 36, .1, 0), (228, 60, 38, .14, 10)], 18, lambda i, j: DEEP if i > 2 else (SHADE if j % 3 == 1 else (FOLD if j % 3 == 2 else SHEET)))
    m.part('tail')
    m.tube(spline([(132, 206, -12, 34), (124, 230, -10, 28), (98, 245, -18, 19), (88, 245, -24, 16)], 5), FOLD, 9, .8)
    m.part('tail_b')
    m.tube(spline([(98, 246, -18, 18), (70, 246, -30, 14), (46, 234, -38, 9), (38, 216, -42, 5), (48, 206, -42, 1)], 6), lambda i, j: SHEET if i < 4 else FOLD, 8, .8)


def head(m):
    m.part('head')
    # A tall soft dome, broad at the jowls, worn thin in folds at the back.
    n = 16
    ring = lambda y, w, d, z=0: [(128 + math.sin(TAU * j / n) * w, y, z + math.cos(TAU * j / n) * d) for j in range(n)]
    m.rings([[(128, 24, -4)], ring(28, 24, 22, -4), ring(40, 44, 38, -3), ring(60, 57, 47), ring(86, 62, 50), ring(112, 63, 50), ring(136, 58, 45), ring(152, 40, 30), [(128, 156, 0)]],
            lambda i, j: SHEET if j in (0, 1, 2, 12, 13, 14, 15) or i < 2 else (FOLD if j in (3, 4, 10, 11) else SHADE))
    on = Egg((128, 92, 0), (64, 70, 51))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(EX), EY + 2, EZ - 4), (25, 26, 12), SOCKET, 11, 4)
        m.ball((X(45), 106, 36), (12, 8, 8), '#ffc4cf', 7, 2)  # a blush: he has been crying
        for k in range(3):  # jowls in rags
            y = 122 + k * 12
            spike(m, (X(56 - k * 7), y, 10 - k * 4), (X(66 - k * 10), y + 26, 12 - k * 4), 9, (SHEET, FOLD, SHADE)[k], 5)
        m.ball((X(5), 105, 51), (3, 4.6, 3), SOCKET, 5, 3)
    # His wail: a great dark hollow, a lip over it and the two fangs that are all he has.
    m.ball((128, 133, 38), (40, 22, 14), MAW, 12, 4)
    lip = [(128 + k * 42, 118 + 11 * k * k, 51 - 9 * k * k, 4.2 - abs(k)) for k in (-1, -.66, -.33, 0, .33, .66, 1)]
    m.tube(lip, FOLD, 5)
    for x, h in ((-22, 17), (22, 17)):
        fang(m, 128 + x, 119 + abs(x) * .16, 52 - abs(x) * .08, 12, h, TOOTH, 7)
    for s, x, y, l in ((-1, 82, 100, 18), (1, 176, 104, 22)):  # drips of himself
        m.tube([(x, y, on.front(x, y, -2)[2], 3), (x + s * 2, y + l * .7, on.front(x, y, 1)[2], 3.4), (x + s * 2, y + l, on.front(x, y, 2)[2], 5)], '#c9f6ff~wet', 5)
    m.part('ok')
    for s in (-1, 1):
        px = 128 + s * EX
        m.ball((px, EY, EZ + 2), (19.6, 20.5, 9.6), IRIS, 11, 5)
        m.ball((px - s * 2, EY + 1, EZ + 7), (12.5, 13.5, 6), IRIS_LT, 9, 3)
        m.ball((px - s * 4, EY + 2, EZ + 11), (6.4, 8.6, 4), INK, 8, 4)
        m.ball((px - s * 4 - 2.6, EY - 2.4, EZ + 14.4), 2.6, WHITE, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        px, pz = 128 + s * EX, EZ + 3 - BACK
        m.ball((px, EY, pz), (19.6, 20.5, 9), '#fffbe6', 10, 4)
        pts = []
        for i in range(12):
            a, k = i / 11 * math.pi * 4.4, 18.6 * (0.1 + 0.74 * i / 11)
            pts.append((px + math.sin(a) * k, EY - math.cos(a) * k, pz + 9 * math.sqrt(max(0.05, 1 - (k / 18.6) ** 2)) + 0.6, 2.1))
        m.tube(pts, '#2f8f5a', 3)
    for s, name in ((-1, 'brow_l'), (1, 'brow_r')):
        m.part(name)
        X = lambda d: 128 + s * d
        m.tube([(X(7), 58, 56, 5.4), (X(24), 48, 56, 7.4), (X(42), 41, 47, 6.8), (X(56), 40, 34, 2.4)], INK, 6)
    m.part('hat')
    # Sat on once too often: a low crown gone in at one side, a wide curled brim, a web on it.
    q = 14
    cx = lambda t: 131 + 9 * t
    hat = lambda y, w, d, t: [(cx(t) + math.sin(TAU * j / q) * w, y - math.sin(TAU * j / q) * w * .16 + (4 * abs(math.sin(TAU * j / q)) if w > 55 else 0) * -1, -5 + math.cos(TAU * j / q) * d) for j in range(q)]
    m.rings([[(131, 38, -5)], hat(38, 40, 34, 0), hat(38, 62, 52, 0), hat(33, 64, 54, 0), hat(32, 41, 36, 0), hat(24, 40, 35, .2), hat(22, 41, 36, .3), hat(12, 38, 33, .6), hat(-4, 46, 39, 1.1), hat(-8, 43, 36, 1.2), [(142, -1, -5)]],
            lambda i, j: FELT_DK if i in (1, 9) else (BAND if i == 4 else ('#a9674c' if i in (2, 3) and j in (0, 1, 13) else FELT)))
    c = (118, 6, 34)
    for a in (-2.5, -1.7, -.8, .2, 1.1):
        m.tube([(*c, 1.1), (c[0] + math.sin(a) * 15, c[1] - math.cos(a) * 12, c[2] - 1.5, .8)], WEB, 3)
    m.tube([(c[0] + math.sin(a) * 9, c[1] - math.cos(a) * 7, c[2] + .6, .9) for a in (-2.5, -1.7, -.8, .2, 1.1)], WEB, 3)


def jaw(m):
    m.part('jaw')
    m.ball((128, 138, 36), (38, 17, 13), MAW, 12, 4)
    lip = [(128 + k * 41, 152 - 17 * k * k, 50 - 9 * k * k, 6.4 - 2 * abs(k)) for k in (-1, -.66, -.33, 0, .33, .66, 1)]
    m.tube(lip, SHEET, 6)
    m.ball((128, 158, 36), (32, 11, 15), FOLD, 9, 4)
    for x in (-15, 15):
        fang(m, 128 + x, 150, 50, 10, -11, TOOTH, 6)
    m.part('tongue')
    m.tube([(128, 146, 36, 12), (128, 144, 49, 14), (129, 149, 55, 9)], TONGUE, 8, .5)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.tube([(a[0] - s * 4, a[1], a[2], 17), (a[0] + s * 14, a[1] + 8, a[2] + 6, 17), (*b, 16)], SHEET, 8)
        m.part(f'fore_{n}')
        k = lambda t: tuple(p + (q - p) * t for p, q in zip(b, c))
        m.tube([(*b, 16), (*k(.4), 17), (*k(.78), 21)], SHEET, 8, .86)
        m.ball(k(.8), (15, 11, 15), DEEP, 8, 3)
        for i in range(4):  # the sleeve hangs in tatters
            t = .12 + i * .2
            p = k(t)
            spike(m, (p[0] + s * 2, p[1] + 12, p[2] - 4), (p[0] - s * (2 + i * 2), p[1] + 34 + (i % 2) * 12, p[2] - 8), 9, (FOLD, SHADE)[i % 2], 4)
        w, h = k(.92), k(1.18)
        m.tube([(*w, 7), (*h, 8)], FOLD, 6)
        m.tube([(w[0] + math.cos(TAU * j / 9) * 11, w[1] + math.sin(TAU * j / 9) * 4, w[2] + math.sin(TAU * j / 9) * 11, 4.4) for j in range(9)], lambda i, j: IRON_LT if i % 3 == 0 else IRON, 5, 1.0, True)
        m.ball(h, (12, 13, 9), SHEET, 7, 4)
        for d, l in ((-40, 22), (-14, 27), (12, 27), (38, 22)):  # long fingers, crooked like the painting's
            q = math.radians(d + s * 10)
            e = (h[0] + math.sin(q) * l, h[1] - math.cos(q) * l, h[2] + 3)
            m.tube([(h[0] + math.sin(q) * 7, h[1] - math.cos(q) * 7, h[2] + 1, 4.8), (*e, 4), (e[0] + math.sin(q) * 5, e[1] - math.cos(q) * 5 + 2, e[2] + 9, 2.4)], SHEET, 4)
        m.part(f'chain_{n}')
        links(m, [(w[0] - s * 1, w[1] + 14 + i * 13, w[2] + 8) for i in range(4)], 6.6, 2.5)


def build():
    m = BossModel('boohoo_rig')
    body(m)
    head(m)
    jaw(m)
    arms(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The green eyes go back into his head and the spirals come out; the brows go up in the middle; the hat slips.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, -46, 0, 0, 0, 3), brow_r=(0, 46, 0, 0, 0, 3), jaw=(4, 0, 0, 0, 0, -2), hat=(6, 16, 0, 2, 0, 1))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    train = lambda p, k=1.0: dict(skirt=(f(p, 5 * k, .1), f(p, 6 * k), 0), tail=(0, f(p, 9 * k, -.1), f(p, 12 * k, -.1)), tail_b=(0, f(p, 14 * k, -.25), f(p, 22 * k, -.25)))
    rattle = lambda p, k=1.0: dict(chain_l=(f(2 * p, 12 * k, .1), f(p, 14 * k), 0), chain_r=(f(2 * p, 12 * k, .6), f(p, 14 * k, .4), 0))

    def idle(p):
        # He hangs in the air and wrings his hands, sniffing: a gulp of the jaw, a hop of the hat.
        sniff = max(0.0, f(2 * p, 1)) ** 4
        return over(train(p), rattle(p), dict(
            hips=(f(p, 3), f(p, 3, .2), 0, f(p, 2), 0, f(2 * p, 2.4)), chest=(2 + f(2 * p, 3), f(p, -4), f(p, 6, .1)), head=(3 + f(2 * p, 3, .2) - 7 * sniff, f(p, 6, -.05), f(p, -9, .1)),
            hat=(-9 * sniff, f(p, 3), 0, 0, 0, 1.6 * sniff), jaw=(3 + f(2 * p, 3, .1), 0, 0, 0, 0, -1.2 - f(2 * p, 1.2, .1)), tongue=(f(2 * p, 6), 0, f(p, 8)), brow_l=(0, 5 * f(2 * p, 1), 0), brow_r=(0, -5 * f(2 * p, 1, .2), 0), bow=(0, f(p, 5), 0),
            arm_l=(f(p, 6), 5 + f(p, 7), 0), fore_l=(-6 + f(2 * p, 10), 8 + f(p, 8), 0), arm_r=(f(p, 6, .5), -5 + f(p, 7, .3), 0), fore_r=(-6 + f(2 * p, 10, .5), -8 + f(p, 8, .4), 0)))

    def gloat(p):
        # Boo-hoo-hoo: holds his sides, throws back his head, and it is not crying at all.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(train(p, 1.6), rattle(2 * p, 1.6), dict(
            hips=(0, 4 * h, 0, 3 * h, 0, 3.4 * q), chest=(-8 + 6 * q, h * -7, 0), head=(-10 + 12 * q, h * 8, h * 10), jaw=(6 + 6 * q, 0, 0, 0, 0, -1.6 - 3 * q), tongue=(-10 * q, 0, h * 10), hat=(-20 * q, 0, 0, 0, 0, 4 * q), bow=(0, 9 * h, 0),
            brow_l=(0, 8, 0, 0, 0, 2 * q), brow_r=(0, -8, 0, 0, 0, 2 * q), arm_l=(10, -4 + 12 * q, 0), fore_l=(20, 50 - 16 * q, 0), arm_r=(10, 4 - 12 * q, 0), fore_r=(20, -50 + 16 * q, 0)))
    # The wail of his painting: both arms flung up, chains flying, mouth as wide as it goes.
    wail = over(dict(hips=(-4, 0, 0, 0, 3, 3), chest=(-14, -5, 6), head=(-7, 5, -6), jaw=(10, 0, 0, 0, 0, -5), tongue=(-10, 0, 0), brow_l=(0, 10, 0), brow_r=(0, -10, 0), hat=(-16, 0, 0, 0, 0, 5),
                     arm_l=(-10, 34, 0), fore_l=(0, -34, 0), chain_l=(-20, 10, 0), arm_r=(-10, -34, 0), fore_r=(0, 34, 0), chain_r=(-20, -10, 0), skirt=(-14, 0, 0), tail=(0, 14, 14), tail_b=(0, 14, 24), bow=(-10, 0, 0)))
    shake = lambda k: over(wail, dict(head=(0, -3 * k, 5 * k), jaw=(0, 0, 0, 0, 0, -.8 * k), tongue=(8 * k, 0, 10 * k), hat=(0, 5 * k, 0), arm_l=(0, 7 * k, 0), arm_r=(0, 7 * k, 0), fore_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), chain_l=(0, 24 * k, 0), chain_r=(0, 24 * k, 0), skirt=(0, 8 * k, 0), tail_b=(0, 0, 16 * k), bow=(0, 10 * k, 0)))
    gather = dict(hips=(6, 0, 0, 0, 0, -5), chest=(16, 0, 0), head=(12, 0, 0), jaw=(-3, 0, 0, 0, 0, 1), hat=(8, 0, 0), arm_l=(34, -14, 0), fore_l=(20, 40, 0), arm_r=(34, 14, 0), fore_r=(20, -40, 0), skirt=(14, 0, 0), brow_l=(0, 8, 0), brow_r=(0, -8, 0))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # A little spook swept out from under his arm and bowled overhand.
    wind = dict(hips=(0, 0, -12), chest=(-10, 6, -30), head=(-4, -4, 30), jaw=(8, 0, 0, 0, 0, -4), hat=(-10, 0, 0, 0, 0, 2), arm_l=(20, 26, 0), fore_l=(0, 20, 0), arm_r=(-30, -40, 0), fore_r=(-40, 34, 0), chain_r=(40, 0, 0), skirt=(10, 0, 0), tail_b=(0, 0, -20), brow_l=(0, 10, 0), brow_r=(0, -10, 0))
    bowl = dict(hips=(4, 0, 14, 0, -8, -1), chest=(22, -4, 30), head=(-12, 2, -26), jaw=(11, 0, 0, 0, 0, -5), tongue=(14, 0, 0), hat=(16, 0, 0, 0, 0, 4), arm_l=(-30, 20, 0), fore_l=(-20, 0, 0), arm_r=(66, 20, 0), fore_r=(44, 0, 0), chain_r=(-70, 0, 0), skirt=(-24, 0, 0), tail=(0, 16, 0), tail_b=(0, 22, 0), brow_l=(0, 10, 0), brow_r=(0, -10, 0))
    after = dict(chest=(9, 0, 10), head=(-6, 0, -8), jaw=(6, 0, 0, 0, 0, -3), arm_r=(24, 6, 0), fore_r=(14, 0, 0), chain_r=(30, 0, 0), skirt=(10, 0, 0), hat=(-6, 0, 0))
    throw = once(15, [(0, shake(0)), (3, wind), (5, bowl), (7, over(bowl, dict(chest=(4, 0, 4), chain_r=(-20, 0, 0)))), (11, after), (15, {})])
    # Soaked, he hangs like washing: arms down, chains on the floor, all of him a size too long.
    limp = dict(hips=(0, 0, 0, 0, 0, -3), chest=(8, 0, 0), arm_l=(10, -26, 0), fore_l=(20, -96, 0), arm_r=(10, 26, 0), fore_r=(20, 96, 0), chain_l=(0, 100, 0), chain_r=(0, -100, 0), tongue=(20, 0, 10))
    knock = over(DAZE, dict(hips=(-8, 0, 0, 0, 5, 2), chest=(-20, -8, 12), head=(-16, 10, 10), jaw=(10, 0, 0, 0, 0, -4), tongue=(-20, 0, 14), hat=(-30, 20, 0, 3, 0, 12), arm_l=(-10, 40, 0), arm_r=(-10, -44, 0), fore_l=(0, -40, 0), fore_r=(0, 40, 0),
                            chain_l=(-30, -50, 0), chain_r=(-30, 50, 0), skirt=(-30, 0, 0), tail=(0, 24, 0), tail_b=(0, 30, 0), bow=(-30, 0, 0)))
    buckle = over(DAZE, limp, dict(chest=(12, 6, -6), head=(10, -10, -6), hat=(10, 0, 0, 0, 0, -1), skirt=(16, 0, 0)))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, dict(head=(-5, 4, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        return over(DAZE, limp, train(p, 1.4), dict(
            hips=(0, f(p, 6), 0, f(p, 4), 0, f(2 * p, 1.6)), chest=(4 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(2 + f(p, 8, .3), f(p, 14, .1), f(p, 12, .2)), hat=(f(2 * p, 6), f(p, 9, -.1), 0), jaw=(3 + f(2 * p, 3), 0, 0, 0, 0, -1.5 - f(2 * p, 1)), tongue=(f(2 * p, 6), 0, f(p, 12)),
            arm_l=(f(p, 12, .2), f(p, 6), 0), arm_r=(f(p, 12, .7), f(p, 6), 0), chain_l=(f(p, 14), f(p, 12, .3), 0), chain_r=(f(p, 14, .5), f(p, 12, .8), 0), bow=(0, f(p, 10), 0)))
    # He goes down like a dropped sheet: the skirt folds under and the hat lands last.
    heap = lambda k=0.0, up=0.0: over(DAZE, limp, dict(hips=(-4, 0, 0, 0, -2, -10 + up), chest=(14 + k, 6, 0), head=(6 + k, 12, 8), hat=(-k, 6, 0, 1, 0, abs(k) * .3), skirt=(-66 + k, 0, 0), tail=(0, 20, 10), tail_b=(0, -20, 10), jaw=(4, 0, 0, 0, 0, -2), arm_l=(-10, 10, 0), arm_r=(-10, -10, 0)))
    reel = over(DAZE, dict(hips=(0, 10, 0, -3, 3, 1), chest=(-10, -14, 16), head=(-10, -12, 10), jaw=(10, 0, 0, 0, 0, -5), hat=(-16, -20, 0, -2, 0, 9), arm_l=(0, 24, 0), arm_r=(0, -50, 0), fore_l=(0, -26, 0), fore_r=(0, 40, 0), chain_l=(0, -40, 0), chain_r=(0, 60, 0), skirt=(-10, -14, 0), tail=(0, -20, 0), tail_b=(0, -30, 0)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, heap(14, 1)), (19, heap(-14, 4)), (23, heap(6)), (28, heap(-2)), (34, heap())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'boohoo_rig')
