"""Rex Rumble, Dinosaur Valley's villain: a tyrannosaur who is nearly all head, very small arms and a very large stomp, the gang's red hide worn as a
champion's sash (docs/WORLD_DINO_2026-12-30.md). Drawn over his painting (public/sprites/visitors/rumble_idle.webp) but facing the eye: his eyes are as big as
his face will hold and nothing hangs over them. Run: blender -b --python rumble_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from dino_plan import BONE, BONE_D, CLAW, DOT, HIDE, HIDE_D, HIDE_L, TAU, bone, fang, spike  # noqa: E402

SKIN, SKIN_D, SKIN_L, SCALE, BELLY, BELLY_D = '#74c44e', '#4b9a42', '#a9e070', '#357c40', '#ffeeb8', '#ecd08c'
MAW, GUM, TONGUE, IRIS, SOCKET = '#5a1a30', '#c5495c', '#f0808e', '#ffcf3a', '#3c7f3c'
#: How far the dizzy eyes wait inside their sockets, px.
BACK = 27
#: Where the eyes stand: half the gap, height, depth.
EX, EY, EZ = 29, 56, 52
BONES = {
    'hips': ((128, 178, -14), (128, 164, -14), None),
    'chest': ((128, 172, -14), (128, 120, -8), 'hips'),
    'head': ((128, 108, -6), (128, 60, 10), 'chest'),
    'jaw': ((128, 96, 4), (128, 112, 70), 'head'),
    'tongue': ((128, 108, 30), (128, 108, 74), 'jaw'),
    'ok': ((128, 60, 40), (128, 50, 40), 'head'),
    'lid_l': ((100, 42, 58), (80, 38, 58), 'head'),
    'lid_r': ((156, 42, 58), (176, 38, 58), 'head'),
    'daze': ((128, 60, 24), (128, 50, 24), 'head'),
    'sash': ((128, 172, 34), (128, 206, 40), 'chest'),
    'arm_l': ((88, 148, 24), (70, 164, 38), 'chest'),
    'fore_l': ((70, 164, 38), (78, 168, 60), 'arm_l'),
    'arm_r': ((168, 148, 24), (186, 164, 38), 'chest'),
    'fore_r': ((186, 164, 38), (178, 168, 60), 'arm_r'),
    'thigh_l': ((92, 178, -10), (76, 206, 10), 'hips'),
    'shin_l': ((76, 206, 10), (74, 230, -8), 'thigh_l'),
    'foot_l': ((74, 230, -8), (72, 238, 30), 'shin_l'),
    'thigh_r': ((164, 178, -10), (180, 206, 10), 'hips'),
    'shin_r': ((180, 206, 10), (182, 230, -8), 'thigh_r'),
    'foot_r': ((182, 230, -8), (184, 238, 30), 'shin_r'),
    'tail': ((116, 184, -48), (66, 196, -84), 'hips'),
    'tail_b': ((66, 196, -84), (26, 166, -86), 'tail'),
    'tail_c': ((26, 166, -86), (20, 108, -78), 'tail_b'),
}


def body(m):
    m.part('hips')
    m.ball((128, 178, -20), (50, 32, 44), SKIN_D, 9, 5)
    m.part('chest')
    trunk = m.egg((128, 156, -14), (54, 48, 50), SKIN, 12, 7)
    front = m.egg((128, 164, 4), (41, 41, 40), BELLY, 11, 6)
    m.tube([(128, 136, -10, 40), (128, 112, -4, 36), (128, 94, 0, 34)], SKIN, 9)
    for k in range(3):  # folds across his belly
        y = 150 + k * 13
        w = 30 - 3 * k
        m.lie(front, [(128 + w * u, y + 4 * (1 - u * u), 1.5) for u in (-1, 0, 1)], BELLY_D, 1.5, 4)
    for x, y, r in ((80, 146, 7), (88, 130, 5), (76, 164, 5), (178, 144, 7), (168, 130, 5), (182, 162, 5)):
        m.ball(trunk.front(x, y, -.6), (r, r * .9, 2.4), SCALE, 7, 2)
    # The ridge down his back, tall enough to show over his shoulders.
    for k, (y, z, h) in enumerate(((104, -38, 24), (120, -54, 26), (142, -66, 24), (166, -68, 20))):
        for s in (-1, 1):
            spike(m, (128 + s * 14, y, z), (128 + s * 30, y - h, z - 14), 10, SCALE, 5, .6)
    m.part('sash')
    # The gang's red hide, worn over one shoulder and hanging in front like a champion's belt.
    top = [(94, 152), (110, 166), (128, 174), (146, 170), (160, 160)]
    hem = [(98, 186), (109, 178), (120, 202), (131, 190), (142, 208), (150, 188), (160, 192)]
    at = lambda x, y, out: front.front(max(92, min(164, x)), min(y, 200), out)
    n = 6
    rows = []
    for v in (0, .5, 1):
        row = []
        for i in range(n + 1):
            u = i / n
            a = top[0][0] + (top[-1][0] - top[0][0]) * u
            ty = next(p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]) for p, q in zip(top, top[1:]) if p[0] <= a <= q[0])
            hx, hy = hem[i]
            x, y = a + (hx - a) * v, ty + (hy - ty) * v
            row.append(at(x, y, 4 + 3 * v))
        rows.append([(p[0], ty_, p[2]) for p, ty_ in zip(row, [r[1] for r in row])])
    verts = [p for r in rows for p in r]
    verts += [(a, b, c - 5) for a, b, c in verts]
    q, half, f, col = n + 1, (n + 1) * 3, [], []
    for r in range(2):
        for i in range(n):
            a = r * q + i
            f += [(a, a + q, a + q + 1, a + 1), (half + a, half + a + 1, half + a + q + 1, half + a + q)]
            col += [HIDE_L if r == 0 else HIDE, HIDE_D]
        a, b = r * q, r * q + n
        f += [(a, half + a, half + a + q, a + q), (b, b + q, half + b + q, half + b)]
        col += [HIDE_D, HIDE_D]
    for i in range(n):
        a, b = i, half - q + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        col += [HIDE_L, HIDE_D]
    m._add(verts, f, col)
    for x, y, r in ((106, 172, 4), (122, 184, 5), (144, 182, 5)):
        m.ball(at(x, y, 7), (r, r * .85, 2), DOT, 6, 2)
    m.part('chest')
    strap = [(94, 152, 38), (78, 130, 30), (84, 110, 6), (100, 104, -22)]
    m.tube([(x, y, z, 6.5) for x, y, z in strap], HIDE_D, 6, .7)
    strap = [(160, 160, 36), (180, 158, 10), (180, 152, -20)]
    m.tube([(x, y, z, 6) for x, y, z in strap], HIDE_D, 6, .7)
    bone(m, (84, 142, 44), (108, 162, 48), 5.5)


def head(m):
    m.part('head')
    skull = m.egg((128, 66, 6), (49, 42, 46), SKIN, 12, 7)
    # A blunt snout as wide as a bus, its lip lifted at the front.
    snout = [[(128, 76, 4)]]
    for z, w, y0, y1 in ((20, 46, 56, 100), (44, 45, 62, 101), (66, 43, 66, 101), (84, 38, 69, 99), (95, 27, 74, 95)):
        ring = []
        for j in range(12):
            a = TAU * j / 12
            c, s = math.cos(a), math.sin(a)
            x = math.copysign(abs(s) ** .8, s) * w
            y = (y0 + y1) / 2 - math.copysign(abs(c) ** .75, c) * (y1 - y0) / 2
            ring.append((128 + x, y, z))
        snout.append(ring)
    snout.append([(128, 85, 98)])
    m.rings(snout, lambda i, j: SKIN_L if j in (0, 11) and i < 5 else SKIN)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(15), 74, 90), (7.6, 6.4, 6), SKIN_L, 8, 4)
        m.ball((X(15.5), 75, 95), (4, 3.8, 3), DOT, 7, 3)
        # The socket's bulge, dark round the eye so the yellow shows.
        m.ball((X(EX), EY, EZ - 20), (23, 23, 21), SKIN, 9, 5)
        m.ball((X(EX), EY, EZ - 7), (19.4, 19.4, 10), SOCKET, 9, 4)
        m.ball((X(46), 84, 26), (9, 12, 10), SKIN_L, 7, 4)
        for x, y, z, r in ((34, 36, 20, 5), (40, 78, 60, 4), (30, 70, 80, 3.4)):
            m.ball((X(x), y, z), (r, r * .85, r * .8), SCALE if z < 50 else SKIN_D, 6, 3)
    for k in range(4):  # the ridge starts on his crown
        z = 18 - k * 17
        y = 28 + k * k * 3.2
        spike(m, (128, y, z), (128, y - 24 + k * 2, z - 13), 11, SCALE, 6, .62)
        if k:
            for s in (-1, 1):
                spike(m, (128 + s * 24, y + 5, z), (128 + s * 38, y - 13, z - 12), 9, SCALE, 5, .62)
    # Gum and a row of cream teeth, the two canines longest.
    lip = [(128 + k * 42, 100 + 1.5 * k * k, 82 - 40 * abs(k) ** 2.6, 3.4) for k in (-1, -.75, -.4, 0, .4, .75, 1)]
    m.tube(lip, SKIN_D, 5)
    m.ball((128, 97, 46), (37, 6, 38), GUM, 10, 3)
    for i in range(10):
        k = (i - 4.5) / 4.5
        fang(m, 128 + k * 38, 99, 83 - 36 * abs(k) ** 2.4, 9.4, 17 if i in (2, 7) else 11 - 2 * abs(k), CLAW, 6)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(EX), EY, EZ), (16.5, 16.5, 9), IRIS, 10, 4)
        m.ball((X(EX - 4.5), EY + 2, EZ + 7.4), (5.4, 8.4, 3), INK, 7, 4)
        m.ball((X(EX - 4.5) - 2, EY - 2.6, EZ + 10), 2, WHITE, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        px, pz = 128 + s * EX, EZ + 1 - BACK
        m.ball((px, EY, pz), (16.5, 16.5, 8), '#fffbe6', 9, 4)
        pts = []
        for i in range(10):
            a, k = i / 9 * math.pi * 4.2, 16 * (0.1 + 0.74 * i / 9)
            pts.append((px + math.sin(a) * k, EY - math.cos(a) * k, pz + 8 * math.sqrt(max(0.05, 1 - (k / 16) ** 2)) + 0.6, 1.9))
        m.tube(pts, '#3a3a58', 3)
    for s, n in ((-1, 'lid_l'), (1, 'lid_r')):
        # The brow: one heavy scaly ridge, low at the nose. It never comes over the pupil.
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(10), 49, EZ + 9, 5.6), (X(24), 40, EZ + 12, 7.6), (X(38), 35, EZ + 5, 7.2), (X(48), 40, EZ - 5, 4.4)], SCALE, 7)
        m.ball((X(35), 32, EZ + 8), (5, 4.4, 4), SKIN_D, 6, 3)


def jaw(m):
    m.part('jaw')
    rows = [[(128, 108, 0)]]
    for z, w, y0, y1 in ((14, 42, 100, 124), (40, 41, 104, 127), (62, 38, 106, 127), (78, 31, 107, 124), (86, 20, 109, 120)):
        rows.append([(128 + math.sin(TAU * j / 12) * w, (y0 + y1) / 2 - math.cos(TAU * j / 12) * (y1 - y0) / 2, z) for j in range(12)])
    rows.append([(128, 114, 89)])
    m.rings(rows, lambda i, j: BELLY if 3 <= j <= 8 else SKIN)
    m.ball((128, 105, 40), (33, 6, 38), MAW, 10, 3)
    for i in range(9):
        k = (i - 4) / 4
        fang(m, 128 + k * 32, 109, 78 - 34 * abs(k) ** 2.4, 8.6, -(14 if i in (1, 7) else 10 - 2 * abs(k)), CLAW, 6)
    m.part('tongue')
    m.tube([(128, 104, 18, 15), (128, 102, 42, 18), (128, 103, 62, 13)], TONGUE, 8, .42)


def limbs(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.tube([(*a, 11.5), (*b, 8)], SKIN, 8)
        m.part(f'fore_{n}')
        m.tube([(*b, 8.4), (*c, 7)], SKIN_D, 7)
        for k in (-1, 1):
            m.tube([(c[0] + k * 4, c[1] - 1, c[2] + 2, 4.4), (c[0] + k * 6, c[1] + 3, c[2] + 10, 3.8)], SKIN, 5)
            spike(m, (c[0] + k * 6, c[1] + 3, c[2] + 11), (c[0] + k * 5, c[1] + 13, c[2] + 16), 3.8, CLAW, 5)
        a, b, c = (BONES[f'{p}_{n}'][0] for p in ('thigh', 'shin', 'foot'))
        m.part(f'thigh_{n}')
        mid = [(p + q) / 2 for p, q in zip(a, b)]
        m.tube([(a[0] + s * 2, a[1] - 6, a[2], 24), (mid[0] + s * 2, mid[1] - 2, mid[2], 25), (*b, 16)], SKIN, 8)
        for x, y, z, r in ((14, 0, 20, 5), (20, 13, 18, 4), (6, 12, 26, 4)):
            m.ball((a[0] + s * x, a[1] + y, z), (r, r, r * .7), SCALE, 6, 3)
        m.part(f'shin_{n}')
        m.tube([(*b, 15.4), ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2 - 1, (b[2] + c[2]) / 2 - 3, 12), (*c, 12.6)], SKIN_D, 8)
        m.part(f'foot_{n}')
        m.ball((c[0], c[1] + 2, c[2] + 8), (19, 11, 22), SKIN_D, 7, 4)
        for d in (-1, 0, 1):
            x, z = c[0] + d * 14, c[2] + 28 - 3 * abs(d)
            m.ball((x, c[1] + 4, z), (8.4, 8, 12), SKIN, 6, 3)
            spike(m, (x + d, c[1] + 3, z + 8), (x + d * 2, c[1] + 9, z + 24), 6.4, CLAW, 6)


def tail(m):
    p = [BONES[k][0] for k in ('tail', 'tail_b', 'tail_c')] + [(24, 104, -76)]
    m.part('tail')
    m.tube([(130, 178, -30, 32), (*p[0], 29), (92, 194, -70, 24), (*p[1], 20)], SKIN, 8)
    m.part('tail_b')
    m.tube([(*p[1], 20.4), (42, 186, -88, 16.5), (*p[2], 13)], SKIN, 7)
    m.part('tail_c')
    m.tube([(*p[2], 13.4), (18, 136, -82, 8.6), (*p[3], 2)], SKIN_D, 6)
    for n, spots_ in (('tail', ((100, 168, -64, 104, 148, -70), (76, 174, -80, 74, 154, -84))), ('tail_b', ((48, 168, -88, 38, 152, -90), (24, 174, -86, 8, 166, -88))), ('tail_c', ((12, 148, -83, -3, 140, -84), (12, 128, -80, 1, 118, -80)))):
        m.part(n)
        for a, b, c, d, e, g in spots_:
            spike(m, (a, b, c), (d, e, g), 8, SCALE, 5, .6)


def build():
    m = BossModel('rumble_rig')
    body(m)
    head(m)
    jaw(m)
    limbs(m)
    tail(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The yellow eyes slip back into their sockets, the spirals come out, the brows go up in the middle.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), lid_l=(0, -40, 0, 0, 0, 3), lid_r=(0, 40, 0, 0, 0, 3), jaw=(10, 0, 0))


def squat(a, side=0.0):
    """Knees bent `a` degrees, his feet where they were."""
    down = 58 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), shin_l=(2 * a, 0, 0), foot_l=(-a, 0, 0), thigh_r=(-a, side * 1.6, 0), shin_r=(2 * a, 0, 0), foot_r=(-a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    wag = lambda p, k=1.0: dict(tail=(0, f(p, 5 * k), f(p, 12 * k)), tail_b=(0, f(p, 7 * k, -.12), f(p, 14 * k, -.12)), tail_c=(0, f(p, 12 * k, -.24), f(p, 16 * k, -.24)))

    def idle(p):
        # Breathing like a bellows: he shifts his weight, clicks his claws, licks a tooth, and leans in once to sniff.
        sniff = max(0.0, f(p, 1, -.3)) ** 3
        click = max(0.0, f(4 * p, 1))
        return over(squat(7 + f(2 * p, 4), f(p, 3)), wag(p), dict(
            chest=(f(2 * p, 2) + 7 * sniff, f(p, -3), f(p, 6, .1)), head=(-3 - 4 * f(2 * p, 1, .1) - 4 * sniff, f(p, 4, .2), f(p, 9, .15)), jaw=(5 + 5 * f(2 * p, 1, .3) - 4 * sniff, 0, 0),
            tongue=(f(2 * p, 5), 0, f(p, 8)), lid_l=(0, 5 * f(2 * p, 1), 0), lid_r=(0, -5 * f(2 * p, 1, .3), 0), sash=(f(2 * p, 5), f(p, 3), 0),
            arm_l=(-8, 8 * click, 0), fore_l=(-16 * click, 0, 0), arm_r=(-8, -8 * (1 - click), 0), fore_r=(-16 * (1 - click), 0, 0)))

    def gloat(p):
        # Head back, roaring with laughter, stamping from foot to foot.
        q, w = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(6), wag(p, 1.7), dict(
            hips=(0, 6 * w, 0, 4 * w, 0, 3 * q), thigh_l=(-34 * max(0, w), 0, 0), shin_l=(30 * max(0, w), 0, 0), thigh_r=(-34 * max(0, -w), 0, 0), shin_r=(30 * max(0, -w), 0, 0),
            chest=(-6, -5 * w, 0), head=(-2 - 9 * q, 0, 8 * w), jaw=(12 + 16 * q, 0, 0), tongue=(-12 * q, 0, f(p, 10)), arm_l=(-20, 40 * q, 0), fore_l=(-40 * q, 0, 0), arm_r=(-20, -40 * q, 0), fore_r=(-40 * q, 0, 0), lid_l=(0, 9, 0), lid_r=(0, -9, 0)))
    # Reared up as he is painted: one great foot in the air, the maw wide open.
    cocked = dict(hips=(-4, -5, 0, -5, 2, 1), chest=(-10, 4, 8), head=(-3, 0, 0), jaw=(38, 0, 0), tongue=(-14, 0, 0), lid_l=(0, 10, 0), lid_r=(0, -10, 0),
                  thigh_l=(6, 5, 0), foot_l=(0, 0, 0), thigh_r=(-62, 0, 0), shin_r=(26, 0, 0), foot_r=(-14, 0, 0), arm_l=(-30, 44, 0), fore_l=(-30, 0, 0), arm_r=(-30, -44, 0), fore_r=(-30, 0, 0),
                  tail=(0, 16, 0), tail_b=(0, 14, 0), tail_c=(0, 16, 0), sash=(24, 0, 0))
    shake = lambda k: over(cocked, dict(chest=(0, 2 * k, 0), head=(2 * k, 3 * k, 4 * k), jaw=(-5 * k, 0, 0), tongue=(6 * k, 0, 9 * k), foot_r=(16 * k, 0, 0), arm_l=(0, 9 * k, 0), arm_r=(0, 9 * k, 0), tail_c=(0, 0, 18 * k)))
    gather = over(squat(26), dict(chest=(18, 0, 0), head=(6, 0, 0), jaw=(-2, 0, 0), arm_l=(10, 10, 0), arm_r=(10, -10, 0), lid_l=(0, 8, 0), lid_r=(0, -8, 0), tail=(0, -8, 0), tail_c=(0, -14, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # The stomp comes down and the bone goes out with it.
    fling = over(squat(16), dict(hips=(6, 0, 0, 0, -8, -1), chest=(24, 0, -6), head=(-4, 0, 0), jaw=(24, 0, 0), tongue=(10, 0, 0), arm_l=(20, 26, 0), arm_r=(20, -26, 0), fore_l=(30, 0, 0), fore_r=(30, 0, 0), lid_l=(0, 10, 0), lid_r=(0, -10, 0), sash=(-24, 0, 0),
                                 tail=(0, 26, 0), tail_b=(0, 22, 0), tail_c=(0, 26, 0)))
    after = over(squat(20), dict(chest=(12, 0, 0), head=(4, 0, 0), jaw=(8, 0, 0), arm_l=(6, 8, 0), arm_r=(6, -8, 0), tail=(0, -8, 0), tail_c=(0, -14, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0), head=(3, 0, 0)))), (10, after), (15, {})])
    knock = over(DAZE, dict(hips=(-6, 0, 0, 0, 4, 1), chest=(-18, -8, 10), head=(-20, 10, 12), jaw=(22, 0, 0), tongue=(-26, 0, 16), arm_l=(-20, 70, 0), fore_l=(-20, 0, 0), arm_r=(-20, -66, 0), fore_r=(-20, 0, 0),
                            thigh_l=(-26, 6, 0), shin_l=(22, 0, 0), thigh_r=(-8, -8, 0), shin_r=(10, 0, 0), sash=(-40, 0, 0), tail=(0, -20, 0), tail_b=(0, -24, 0), tail_c=(0, -30, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(12, 6, -6), head=(6, -6, -6), arm_l=(20, 10, 0), arm_r=(20, -10, 0), sash=(16, 0, 0), tail=(0, 8, 0)))
    limp = dict(arm_l=(26, 0, 0), fore_l=(30, 0, 0), arm_r=(26, 0, 0), fore_r=(30, 0, 0), tail=(0, -14, 0), tail_b=(0, -26, 0), tail_c=(0, -34, 0))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, squat(8), dict(head=(-6, 0, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # Seeing stars: his great head goes round and the rest of him tries to stay under it.
        return over(DAZE, limp, squat(14 + f(2 * p, 6), f(p, 4)), dict(
            chest=(8 + f(p, 6, .25), f(p, 8), f(p, 6)), head=(-6 + f(p, 9, .3), f(p, 13, .05), f(p, 12, .1)), jaw=(5 + f(2 * p, 5), 0, 0), tongue=(10 + f(2 * p, 7), 0, 8 + f(p, 14)), arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0), sash=(f(2 * p, 7), f(p, 6), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, limp, dict(
        hips=(-6, 0, 0, 0, -6, -17 + up), thigh_l=(-74 + k, 26, 0), shin_l=(20 - k, 0, 0), foot_l=(-10, 0, 0), thigh_r=(-70 + k, -28, 0), shin_r=(16, 0, 0), foot_r=(-10, 0, 0), chest=(6 + k, 5, 0), head=(6 + k, 14, 8), jaw=(3, 0, 0), tongue=(14, 0, 12), sash=(-30, 0, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-12, -14, 16), head=(-16, -14, 14), jaw=(12, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -70, 0), thigh_l=(-40, 10, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), tail=(0, 14, 0), tail_c=(0, 20, 0)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, sat(12, 1)), (19, over(sat(-12, 3), dict(head=(-16, 0, 0)))), (23, sat(6)), (28, sat(-2)), (34, sat())])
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
    ends(build, BONES, clips(), 'rumble_rig')
