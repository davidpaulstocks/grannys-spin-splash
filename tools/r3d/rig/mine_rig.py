"""Mad Mine, the Speedboat's villain: a rusty sea mine off its mooring, balanced on its own chain like a cobra, six red lamps lit
(docs/WORLD_SPEEDBOAT_2026-12-30.md). His eyes sit high and his grin low, so the aim ring frames the grin and leaves the scowl clear.
Drawn over his painting (public/sprites/visitors/madmine_idle.webp). Run: blender -b --python mine_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402

IRON, IRON_DK, IRON_LT, IRON_HI = '#565b78~wet', '#3a3e59~wet', '#7c83a6~wet', '#a3aaca~wet'
RUST, RUST_DK = '#c2703d', '#8f4c33'
LAMP, LAMP_DK, LAMP_LT, BRASS = '#ff3a34~wet', '#c41f2f~wet', '#ffd9b8~wet', '#e2a33a~gold'
LINK, LINK_DK, SCLERA = '#b08a6a', '#7d5a48', '#fff3b8'
GUMS = '#8e2440'
#: How far the beaten face waits inside the ball, px.
BACK = 30
CX, CY, R = 128, 92, 62
TAU = 2 * math.pi
BONES = {
    'coil': ((CX, 236, 0), (CX, 224, 0), None),
    'c1': ((CX, 224, 0), (CX, 188, 0), 'coil'),
    'c2': ((CX, 188, 0), (CX, 152, 0), 'c1'),
    'ball': ((CX, 152, 0), (CX, 92, 0), 'c2'),
    'ok': ((CX, 70, 40), (CX, 54, 40), 'ball'),
    'daze': ((CX, 70, 10), (CX, 54, 10), 'ball'),
    'jaw': ((CX, 104, 6), (CX, 140, 50), 'ball'),
    'lamps_l': ((CX - 40, 48, 0), (CX - 70, 16, 0), 'ball'),
    'lamps_r': ((CX + 40, 48, 0), (CX + 70, 16, 0), 'ball'),
    'lamp_t': ((CX, 32, 0), (CX, 0, 0), 'ball'),
    'arm_l': ((72, 116, 4), (50, 134, 10), 'ball'),
    'fore_l': ((50, 134, 10), (36, 172, 24), 'arm_l'),
    'hand_l': ((36, 172, 24), (34, 192, 28), 'fore_l'),
    'arm_r': ((184, 116, 4), (206, 134, 10), 'ball'),
    'fore_r': ((206, 134, 10), (220, 172, 24), 'arm_r'),
    'hand_r': ((220, 172, 24), (222, 192, 28), 'fore_r'),
}


def out_at(deg, tip=0.0, r=R):
    """A place on the ball's skin `deg` round from its crown, `tip` degrees toward the eye, and the way out from there."""
    a, t = math.radians(deg), math.radians(tip)
    d = Vector((math.sin(a) * math.cos(t), -math.cos(a) * math.cos(t), math.sin(t)))
    return Vector((CX, CY, 0)) + d * r, d


def lamp(m, deg, tip=0.0, k=1.0):
    p, d = out_at(deg, tip, R - 4)
    m.turned(p, d, [(0, 0), (0, 15 * k), (9 * k, 14 * k), (12 * k, 11 * k), (12 * k, 0)], lambda i, j: BRASS if i == 2 else IRON_DK, 8)
    m.turned(p, d, [(12 * k, 0), (12 * k, 10 * k), (27 * k, 10 * k), (35 * k, 7 * k), (38 * k, 0)], lambda i, j: LAMP_DK if j in (3, 4, 5) and i == 1 else LAMP, 9)
    c = p + d * 26 * k + Vector((-3, 0, 8.6 * k))
    m.ball(tuple(c), (3, 5, 2), LAMP_LT, 5, 3)


def spike(m, deg, tip=0.0, k=1.0):
    p, d = out_at(deg, tip, R - 3)
    m.turned(p, d, [(0, 0), (0, 8.5 * k), (5 * k, 8 * k), (21 * k, 0)], IRON_LT, 6)


def link(m, at, along, r, turn, colour):
    """One link of chain lying along `along`, its flat side `turn` degrees round."""
    d = Vector(along).normalized()
    u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((0, 1, 0))).normalized()
    w = d.cross(u)
    t = math.radians(turn)
    s = u * math.cos(t) + w * math.sin(t)
    pts = []
    for j in range(8):
        a = TAU * j / 8 + .39
        pts.append((*(Vector(at) + d * math.cos(a) * r * 1.15 + s * math.sin(a) * r * 0.78), r * 0.3))
    m.tube(pts, colour, 4, 1.0, True)


def chain(m):
    m.part('coil')
    n = 11  # coiled on the ground like a rope
    for j in range(n):
        a = TAU * j / n * 1.05 + .5
        r = 52 - 1.2 * j
        link(m, (CX + math.sin(a) * r, 233 - (j % 2) * 1.5, math.cos(a) * r * .62), (math.cos(a), 0, -math.sin(a) * .62), 11.5, 90 if j % 2 else 25, LINK if j % 2 else LINK_DK)
    for j in range(4):
        a = TAU * j / 4
        link(m, (CX + math.sin(a) * 20, 226, math.cos(a) * 14), (math.cos(a), 0, -math.sin(a)), 11, 90 if j % 2 else 25, LINK_DK if j % 2 else LINK)
    for n, y0 in (('c1', 216), ('c2', 180)):
        m.part(n)
        for k in range(2):
            link(m, (CX, y0 - k * 18, 0), (0, -1, 0), 12.5, 90 * k, LINK if k else LINK_DK)


def ball(m):
    m.part('ball')
    rust = {(3, 1), (4, 1), (3, 2), (6, 15), (7, 15), (7, 14), (8, 2), (2, 13), (5, 9), (6, 9), (4, 6), (9, 0)}
    skull = m.egg((CX, CY, 0), (R, R, R), lambda i, j: RUST if (i, j) in rust else (IRON_HI if i in (1, 2) and j in (14, 15, 0) else (IRON_DK if i > 8 or 5 < j < 11 else IRON)), 16, 11)
    # Welded bands with rivets, over the crown and round the back.
    for s in (-1, 1):
        m.tube([(CX + s * math.sin(t) * R * .8, CY - math.cos(t) * R * 1.0, (1 - .36 * math.sin(t) ** 2) ** .5 * R * .0 + math.sin(t) * R * .62, 2.6) for t in (.25, .5, .75, 1.0)], IRON_DK, 4)
        for x, y in ((24, 40), (44, 58), (57, 84), (54, 118), (34, 142)):
            m.ball(skull.front(CX + s * x, y, .5), (3.6, 3.6, 2.6), IRON_HI, 5, 2)
    m.turned((CX, CY + R - 4, 0), (0, 1, 0), [(0, 0), (0, 17), (8, 15), (12, 9), (12, 0)], IRON_LT, 9)  # the eye the chain hangs from
    for d, t in ((-60, 0), (60, 0), (-112, 6), (112, 6), (-148, 10), (148, 10), (-20, -20), (20, -20)):
        spike(m, d, t)
    # The grin's hollow, its iron lip and a row of fangs.
    m.ball((CX, 112, 24), (47, 25, 42), MOUTH, 13, 6)
    lip = [(CX - 50, 92, 32), (CX - 40, 95, 46), (CX - 21, 98, 59), (CX, 99, 64), (CX + 21, 98, 59), (CX + 40, 95, 46), (CX + 50, 92, 32)]
    m.tube([(*p, 5.4) for p in lip], IRON_LT, 6)
    for k in range(8):
        t = (k - 3.5) / 3.5
        a = t * 1.0
        fang(m, CX + math.sin(a) * 54, 101 - abs(t) * 4, 4 + math.cos(a) * 60, 13, 18 - abs(t) * 4, TOOTH, 7)
    m.part('ok')
    for s in (-1, 1):
        x = CX + s * 23
        p = skull.front(x, 73, 0)
        m.ball((p[0], p[1], p[2] + 1), (18, 16.5, 10), SCLERA, 10, 5)
        m.ball((p[0] - s * 4, p[1] + 2, p[2] + 9), (6.4, 7.8, 3.4), INK, 7, 4)
        m.ball((p[0] - s * 4 - 2.4, p[1] - 1.4, p[2] + 12), (2.4, 2.4, 1.3), WHITE, 5, 2)
        m.tube([(x - s * 20, 75, p[2] + 15, 6.4), (x - s * 2, 60, p[2] + 11, 7.4), (x + s * 20, 47, p[2] - 3, 5.4)], IRON_DK, 6)
        m.ball((x + s * 6, 54, p[2] + 13), (3, 3, 2.2), IRON_HI, 5, 2)
    m.part('daze')
    for s in (-1, 1):
        x = CX + s * 23
        m.spiral_eye(skull, x, 74, 18, BACK)
        z = skull.front(x, 74, 0)[2] - BACK
        m.tube([(x - s * 18, 51, z + 6, 5), (x, 50, z + 8, 6), (x + s * 18, 60, z, 4.6)], IRON_DK, 6)
    m.part('jaw')
    m.tube([(CX - 50, 102, 26, 6), (CX - 42, 120, 42, 9), (CX - 22, 131, 54, 10.5), (CX, 134, 58, 11), (CX + 22, 131, 54, 10.5), (CX + 42, 120, 42, 9), (CX + 50, 102, 26, 6)], IRON_LT, 8)
    m.ball((CX, 132, 22), (42, 15, 36), IRON, 10, 4)
    m.tube([(CX - 40, 113, 40, 4), (CX - 20, 122, 55, 4.4), (CX + 20, 122, 55, 4.4), (CX + 40, 113, 40, 4)], GUMS, 5)
    m.ball((CX, 124, 34), (23, 6, 20), '#ff7f96', 8, 3)
    for k in range(7):
        t = (k - 3) / 3
        a = t * .86
        fang(m, CX + math.sin(a) * 52, 122 - abs(t) * 7, 4 + math.cos(a) * 57, 12.5, -(15 - abs(t) * 3), TOOTH, 7)
    for x in (-26, 0, 26):
        m.ball((CX + x, 137 - abs(x) * .1, 66 - abs(x) * .28), (3, 3, 2.2), RUST_DK, 5, 2)
    m.part('lamps_l')
    lamp(m, -40, 8)
    lamp(m, -86, 0, .92)
    m.part('lamps_r')
    lamp(m, 40, 8)
    lamp(m, 86, 0, .92)
    m.part('lamp_t')
    lamp(m, 0, 4, 1.12)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.ball(tuple(a), 12, IRON_LT, 8, 5)
        m.tube([(*a, 8), (*b, 8)], IRON_DK, 6)
        m.ball(tuple(b), 10.5, IRON_LT, 7, 4)
        m.part(f'fore_{n}')
        d = (c - b).normalized()
        # The gauntlet: a flared iron cuff with a rusty band.
        m.turned(tuple(b + d * 3), tuple(d), [(0, 0), (0, 11), (6, 16), (26, 19), (32, 19), (34, 15), (36, 0)], lambda i, j: (IRON_DK, IRON, IRON, RUST, IRON_LT, IRON_DK)[i], 10)
        m.part(f'hand_{n}')
        m.ball((c.x, c.y + 10, c.z), (15, 14, 14), IRON, 8, 5)
        for k in range(4):
            m.ball((c.x - 11 + k * 7.3, c.y + 13, c.z + 11), (4.8, 9, 6.6), IRON_LT if k % 2 else IRON, 5, 3)
        m.tube([(c.x - s * 12, c.y + 5, c.z + 8, 5.6), (c.x - s * 2, c.y + 5, c.z + 17, 5.4)], IRON_LT, 5)


def build():
    m = BossModel('mine_rig')
    chain(m)
    ball(m)
    arms(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT + 2, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(16, 0, 0))


def coil(a, lean=0.0, side=0.0):
    """The chain as a spring: its two halves folded `a` degrees either way, the ball kept upright and `lean`ing."""
    return dict(c1=(lean * .5, a + side, 0), c2=(lean * .5, -2 * a, 0), ball=(0, a, 0))


UP = dict(arm_l=(0, 62, 0), fore_l=(0, 96, 0), arm_r=(0, -62, 0), fore_r=(0, -96, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # He sways on his chain like a snake and springs a little; the lamps jiggle, the fists knock together.
        return over(coil(20 + f(2 * p, 7), 3 + f(2 * p, 2), f(p, 7)), dict(
            ball=(f(2 * p, 3, .1), f(p, 5, .15), f(p, 9, .1)), jaw=(3 + f(2 * p, 4), 0, 0), lamps_l=(0, f(2 * p, 4, .2), 0), lamps_r=(0, f(2 * p, 4, .7), 0), lamp_t=(f(2 * p, 4), f(p, 5, .3), 0),
            arm_l=(f(p, 8), 10 + f(2 * p, 7), 0), fore_l=(-20 + f(2 * p, 10, .1), -8, 0), arm_r=(f(p, 8, .5), -10 - f(2 * p, 7), 0), fore_r=(-20 + f(2 * p, 10, .6), 8, 0)))

    def gloat(p):
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(coil(44 - 40 * q, 0, h * 6), UP, dict(
            coil=(0, 0, 0, 0, 0, 3 * q), ball=(-8 + 8 * q, h * 8, h * 24), jaw=(20 * q, 0, 0), arm_l=(0, 14 * q, 0), arm_r=(0, -14 * q, 0), lamps_l=(0, -8 * q, 0), lamps_r=(0, 8 * q, 0)))
    roar = over(coil(6), UP, dict(ball=(-16, 0, 0), jaw=(40, 0, 0), lamps_l=(0, -9, 0), lamps_r=(0, 9, 0)))
    shake = lambda k: over(roar, dict(ball=(0, 3 * k, 6 * k), jaw=(4 * k, 0, 0), lamps_l=(0, 7 * k, 0), lamps_r=(0, 7 * k, 0), lamp_t=(0, 10 * k, 0), fore_l=(0, 8 * k, 0), fore_r=(0, 8 * k, 0)))
    gather = over(coil(58, 14), dict(ball=(16, 0, 0), jaw=(-2, 0, 0), arm_l=(20, 0, 0), fore_l=(-60, 0, 0), arm_r=(20, 0, 0), fore_r=(-60, 0, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # He hauls the torpedo over his head and slings it down the middle.
    wind = over(coil(34, -18, 10), dict(ball=(-22, 10, -26), jaw=(18, 0, 0), arm_r=(-30, -110, 0), fore_r=(0, -50, 0), arm_l=(-40, 20, 0), fore_l=(-40, 0, 0)))
    fling = over(coil(10, 30, -8), dict(coil=(0, 0, 0, 0, -4, 0), ball=(14, -8, 28), jaw=(34, 0, 0), arm_r=(-76, -30, 0), fore_r=(-20, 0, 0), arm_l=(30, 40, 0), fore_l=(0, 40, 0), lamps_l=(10, 0, 0), lamps_r=(10, 0, 0), lamp_t=(16, 0, 0)))
    after = over(coil(30, 12), dict(ball=(6, 0, 12), arm_r=(-20, -8, 0), arm_l=(6, 10, 0), jaw=(8, 0, 0)))
    throw = once(15, [(0, shake(0)), (3, wind), (5, fling), (7, over(fling, dict(ball=(5, 0, 6), arm_r=(8, 10, 0)))), (11, after), (15, {})])
    knock = over(DAZE, coil(8, -26), dict(coil=(0, 0, 0, 0, 3, 1), ball=(-26, 8, 16), jaw=(16, 0, 0), arm_l=(10, 74, 0), fore_l=(0, 30, 0), arm_r=(10, -74, 0), fore_r=(0, -30, 0), lamps_l=(-16, -8, 0), lamps_r=(-16, 8, 0), lamp_t=(-24, 0, 0)))
    buckle = over(DAZE, coil(52, 14), dict(ball=(10, -8, -10), arm_l=(16, 0, 0), fore_l=(-30, 0, 0), arm_r=(16, 0, 0), fore_r=(-30, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, coil(20), dict(ball=(-4, 5, 0)))), (12, DAZE)])

    def dizzy(p):
        # Soaked through: the chain sags and he rolls round on top of it, arms hanging.
        return over(DAZE, coil(40 + f(2 * p, 7), 5, f(p, 7)), dict(
            ball=(f(p, 12, .25), f(p, 14), f(p, 16, .1)), jaw=(f(2 * p, 6), 0, 0), arm_l=(-6 + f(p, 14, .2), f(p, 8), 0), fore_l=(f(p, 14), 8, 0), arm_r=(-6 + f(p, 14, .7), f(p, 8), 0), fore_r=(f(p, 14, .5), -8, 0),
            lamps_l=(f(p, 8), f(p, 8, .3), 0), lamps_r=(f(p, 8), f(p, 8, .6), 0), lamp_t=(f(p, 14, .1), f(p, 14, .35), 0)))
    down = lambda t=0.0, k=0.0, up=0.0: over(DAZE, coil(80), dict(coil=(0, 0, 0, 0, 0, up), ball=(-8 + k, t, 6), jaw=(6, 0, 0), arm_l=(-10, 30, 0), fore_l=(-10, 34, 0), arm_r=(-10, -30, 0), fore_r=(-10, -34, 0), lamps_l=(0, -9, 0), lamps_r=(0, 9, 0), lamp_t=(0, 20, 0)))
    reel = over(DAZE, coil(24, -10, 16), dict(ball=(-10, 26, -20), jaw=(10, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -96, 0), fore_r=(0, -40, 0), lamp_t=(0, 20, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (15, down(-24)), (18, down(10, 0, 5)), (22, down(-10)), (28, down(4)), (34, down(-3))])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'mine_rig')
