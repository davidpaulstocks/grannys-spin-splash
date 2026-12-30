"""Rivet Rex, the Workshop's villain, with a skeleton: a rusty armoured robot with a bucket helmet, a glowing red
visor, a jagged iron mouth, a smoking exhaust, pipe arms with grabbing claws and big boots. Drawn by hand in code
after our painting (public/sprites/visitors/rivet_*.webp), in its pixels (256 box, x right, y down, z toward the
eye). His head sits where his weak point is (villains.data.ts); the red-hot bolt he throws comes up in his claw.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

IRON, IRON_DK, IRON_LT, DARK = '#8f939f', '#5d6170', '#b4b9c4', '#2a2832'
RUST, RUST_DK = '#b8663a', '#8d4a2b'
GLOW, GLOW_LT, HOT, HOT_LT = '#ff3a2c', '#ffc7b4', '#ff6a1a', '#ffd257'
STEAM = '#e8ecf2'

BONES = {
    'root': ((128, 184, 0), (128, 164, 0), None),
    'body': ((128, 168, 0), (128, 116, 0), 'root'),
    'head': ((128, 110, 0), (128, 60, 0), 'body'),
    'jaw': ((128, 96, 4), (128, 104, 34), 'head'),
    'visor': ((128, 67, 30), (128, 60, 40), 'head'),
    'woozy': ((128, 67, 30), (128, 60, 40), 'head'),
    'wince': ((128, 67, 30), (128, 60, 40), 'head'),
    'stars': ((128, 26, 0), (128, 6, 0), 'head'),
    'pipe': ((92, 100, -26), (88, 60, -24), 'body'),
    'steam': ((68, 40, -20), (64, 20, -20), 'pipe'),
    'arm_l': ((80, 122, 0), (62, 148, 8), 'body'),
    'fore_l': ((62, 148, 8), (36, 124, 32), 'arm_l'),
    'claw_l': ((38, 122, 32), (22, 104, 36), 'fore_l'),
    'grip_l': ((36, 124, 32), (40, 98, 36), 'fore_l'),
    'bolt': ((34, 104, 36), (34, 84, 36), 'fore_l'),
    'arm_r': ((176, 122, 0), (194, 148, 8), 'body'),
    'fore_r': ((194, 148, 8), (220, 124, 32), 'arm_r'),
    'claw_r': ((218, 122, 32), (234, 104, 36), 'fore_r'),
    'grip_r': ((220, 124, 32), (216, 98, 36), 'fore_r'),
    'leg_l': ((112, 184, 0), (100, 208, 6), 'root'),
    'shin_l': ((100, 208, 6), (94, 240, 6), 'leg_l'),
    'leg_r': ((144, 184, 0), (156, 208, 6), 'root'),
    'shin_r': ((156, 208, 6), (162, 240, 6), 'leg_r'),
}


def rusty(seed, base=IRON, much=0.0):
    """Iron with rust blooming over it in big soft patches (never a chequerboard): a colour for each face."""
    def pick(i, j):
        v = math.sin(i * 1.3 + seed) + math.sin(j * 0.85 + seed * 2.1) + 0.7 * math.sin((i + j) * 0.6 + seed * 3.7) + much
        return mix(base, RUST if v < 1.6 else RUST_DK, min(1.0, max(0.0, v * 0.75)))
    return pick


class Rusted(RigModel):
    """Where a solid is painted by a function its colours run into each other from corner to corner, as rust does."""

    def rings(self, rows, colour):
        self._blend = callable(colour)
        super().rings(rows, colour)
        self._blend = False

    def _add(self, verts, faces, colours):
        if getattr(self, '_blend', False):
            at = {}
            for f, c in zip(faces, colours):
                for i in f:
                    at.setdefault(i, []).append([int(c[k:k + 2], 16) for k in (1, 3, 5)])
            hexes = {i: '#' + ''.join('%02x' % round(sum(q) / len(q)) for q in zip(*cs)) for i, cs in at.items()}
            colours = [tuple(hexes[i] for i in f) for f in faces]
        super()._add(verts, faces, colours)


def bolts(m, spots, r=2.6):
    for p in spots:
        m.ball(p, (r, r, r * 0.8), IRON_LT, 5, 2)


def rod(m, a, b, ra, rb, colour, sides=10, rings=1):
    """A pipe from a to b, in `rings` lengths."""
    pts = [(*[a[k] + (b[k] - a[k]) * i / rings for k in range(3)], ra + (rb - ra) * i / rings) for i in range(rings + 1)]
    m.tube(pts, colour, sides)


def ribbed(m, a, b, r, n=3):
    """A bendy pipe: fat rings strung along a line."""
    pts = []
    for i in range(n * 2 + 1):
        k = i / (n * 2)
        pts.append((*[a[c] + (b[c] - a[c]) * k for c in range(3)], r if i % 2 else r * 0.76))
    m.tube(pts, lambda i, j: IRON if i % 4 < 2 else IRON_DK, 7)


def teeth(m, xs, y, z, tall, colour):
    """A jagged row of iron: four-sided spikes from y to y + tall."""
    for x in xs:
        w = 4.8
        m.raw([(x - w, y, z - 3), (x + w, y, z - 3), (x + w, y, z + 2), (x - w, y, z + 2), (x, y + tall, z)],
              [(0, 1, 2, 3), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], colour)


def build():
    m = Rusted('rivet_rig')
    # -- hips (they stay with the legs) ---------------------------------------------------------------------
    m.part('root')
    m.lathe(128, [(171, 0), (172, 30), (180, 33), (190, 26), (196, 12), (197, 0)], rusty(1), 10, 0, 0.8)
    m.lathe(128, [(158, 0), (159, 23), (163, 25), (166, 21), (170, 25), (174, 22), (175, 0)], IRON_DK, 10, 0, 0.82)
    # -- trunk ----------------------------------------------------------------------------------------------
    m.part('body')
    m.lathe(128, [(107, 0), (108, 32), (114, 47), (126, 52), (142, 49), (156, 38), (163, 30), (164, 0)], rusty(2.4, IRON, 0.25), 16, 0, 0.82)
    m.box((128, 142, 38), (40, 24, 8), RUST, 1.5, (-14, 0, 0))
    m.box((128, 142, 41), (32, 17, 6), IRON, 1, (-14, 0, 0))
    bolts(m, [(111, 133, 44), (145, 133, 44), (112, 152, 40), (144, 152, 40)])
    bolts(m, [(98, 119, 35), (158, 119, 35)], 3)
    m.lathe(128, [(100, 0), (101, 22), (110, 24), (111, 0)], IRON_DK, 12, 0, 0.9)
    for s in (-1, 1):
        m.ball((128 + s * 52, 119, 0), (20, 18, 20), rusty(3 + s, IRON, 0.5), 9, 5, s * 14)
        m.ball((128 + s * 58, 118, 17), (5, 5, 3.4), IRON_LT, 7, 3)
    m.box((92, 104, -28), (36, 34, 24), rust_box(0), 3)
    # -- the smoking exhaust ----------------------------------------------------------------------------------
    m.part('pipe')
    m.tube([(92, 96, -26, 10), (91, 74, -25, 9.5), (87, 62, -24, 9.5), (74, 46, -21, 9)], rusty(5, IRON_DK, 0.2), 9)
    m.tube([(76, 48.5, -21.5, 11), (71, 42, -20, 11)], IRON, 9)
    m.ball((69.5, 40.5, -19.6), (7.5, 7.5, 7.5), DARK, 7, 3)
    m.part('steam')
    for x, y, r_ in ((66, 32, 7), (59, 22, 9), (65, 12, 7.5)):
        m.ball((x, y, -18), (r_, r_ * 0.9, r_ * 0.9), STEAM, 7, 4)
    # -- head ---------------------------------------------------------------------------------------------------
    m.part('head')
    m.lathe(128, [(36, 0), (37, 24), (42, 29), (62, 31), (84, 32), (102, 31), (107, 27), (108, 0)], rusty(0.4, IRON, 0.1), 14, 0, 0.94)
    m.lathe(128, [(43, 29.4), (43, 31.5), (47, 32), (47, 30)], IRON_DK, 14, 0, 0.94)
    m.box((128, 67, 28), (54, 23, 12), RUST, 2.5)
    m.box((128, 67, 33), (47, 16, 6), DARK, 1)
    m.box((128, 92, 27), (45, 22, 8), DARK, 1.5)
    teeth(m, (109, 118.5, 128, 137.5, 147), 81, 33, 9, IRON_LT)
    bolts(m, [(104, 60, 34), (152, 60, 34), (104, 74, 34), (152, 74, 34)], 2.3)
    bolts(m, [(114, 48, 28), (142, 48, 28)], 2.6)
    for s in (-1, 1):
        m.tube([(128 + s * 30, 72, 0, 11), (128 + s * 37, 72, 0, 11)], IRON_DK, 9)
        m.tube([(128 + s * 36, 72, 0, 6), (128 + s * 41, 72, 0, 6)], RUST, 6)
    m.part('jaw')
    m.box((128, 103, 27), (48, 10, 14), IRON, 2)
    teeth(m, (113.5, 123, 132.5, 142), 99, 34, -9, IRON_LT)
    m.part('visor')
    m.box((128, 67, 36), (43, 12, 4), GLOW, 1)
    for s in (-1, 1):  # two hot eyes under slanting iron lids: a scowl
        m.ball((128 + s * 11.5, 68, 38), (6.5, 4.6, 2.6), GLOW_LT, 8, 3)
        m.box((128 + s * 12, 60, 38), (25, 6.5, 5), IRON_DK, 1, (0, 0, s * -17))
    m.part('woozy')  # dazed: two lamps gone cross-eyed, one smaller than the other, under lids that hang
    for s, big, low in ((-1, 11, 0), (1, 9, 2)):
        x = 128 + s * 12.5
        m.ball((x, 67 + low, 37), (big, big, 4.5), GLOW_LT, 10, 4)
        m.ball((x - s * 4.6, 69.5 + low, 41), (3.9, 4.3, 2.2), '#5a1015', 7, 3)
        m.box((x, 59 + low, 40), (25, 8, 6), IRON_DK, 1, (0, 0, s * 15))
    m.part('wince')  # hit: his lamps screwed shut
    for s in (-1, 1):
        m.tube([(128 + s * x, y, 38, 2.6) for x, y in ((21, 60), (6, 67.5), (21, 75))], GLOW_LT, 5)
    m.part('stars')
    star_ring(m, (128, 24, 0), 56, 5, 18, '#ffe04a')
    # -- arms ------------------------------------------------------------------------------------------------------
    for s, side in ((-1, 'l'), (1, 'r')):
        X = lambda dx: 128 + s * dx
        m.part('arm_' + side)
        ribbed(m, (X(50), 126, 0), (X(65), 147, 8), 10)
        m.ball((X(66), 148, 8), (11, 11, 11), IRON_DK, 8, 4)
        m.part('fore_' + side)
        rod(m, (X(67), 148, 11), (X(86), 131, 28), 15, 17, rusty(6 + s, IRON, 0.35), 11, 3)
        rod(m, (X(84), 132.5, 26.5), (X(88), 129, 30), 18.5, 18.5, IRON_DK, 11)
        m.ball((X(91), 125, 32), (9, 9, 9), IRON, 8, 5)
        m.box((X(77), 144, 34), (14, 9, 5), GLOW if s < 0 else RUST_DK, 1, (0, 0, s * -40))
        m.tube(spline([(X(80), 146, 12, 3.6), (X(74), 166, 6, 3.6), (X(60), 168, 2, 3.6), (X(62), 150, 4, 3.6)], 5), DARK, 5)
        m.part('claw_' + side)  # the outer prong
        m.tube(spline([(X(92), 124, 32, 6.5), (X(108), 116, 34, 7.5), (X(112), 98, 36, 6.5), (X(103), 86, 38, 2.6)], 5), IRON_LT, 7, 1.25)
        m.part('grip_' + side)  # the inner two
        for z in (24, 44):
            m.tube(spline([(X(90), 122, 32, 6), (X(82), 110, z, 6.4), (X(84), 95, z, 5.4), (X(94), 87, z - 1, 2.4)], 4), IRON, 5, 1.1)
    m.part('bolt')  # red-hot, straight from the forge: only his wind-up brings it out
    m.tube([(34, 114, 36, 7), (34, 90, 36, 7)], lambda i, j: HOT if i % 2 else '#e04a14', 8)
    m.lathe(34, [(74, 0), (75, 13), (79, 15.5), (88, 15.5), (91, 13), (92, 0)], lambda i, j: HOT_LT if i < 2 else HOT, 6, 36)
    # -- legs ------------------------------------------------------------------------------------------------------
    for s, side in ((-1, 'l'), (1, 'r')):
        m.part('leg_' + side)
        ribbed(m, (128 + s * 15, 184, 0), (128 + s * 27, 206, 6), 11)
        m.part('shin_' + side)
        m.ball((128 + s * 28, 208, 7), (12, 11, 12), IRON, 8, 4)
        bolts(m, [(128 + s * 28, 208, 19)], 4)
        rod(m, (128 + s * 29, 213, 4), (128 + s * 34, 234, 4), 12.5, 18, rusty(8 + s, IRON, 0.4), 10, 2)
        m.box((128 + s * 35, 239, 10), (34, 15, 44), IRON_DK, 4)
        m.box((128 + s * 35, 236, 24), (30, 11, 20), RUST, 3)
    return m


def rust_box(seed):
    """A box's own rust, by the way a face looks."""
    return lambda n: mix(IRON_DK, RUST_DK, 0.5 + 0.5 * math.sin(n[0] * 3 + n[1] * 5 + n[2] * 2 + seed))


# -- how he moves -----------------------------------------------------------------------------------------------------
HERE = (0, 0, 0)


def servo(p, turns=1, off=0.0):
    """A machine's sweep: it slides over, stops dead, waits, slides back (-1 to 1)."""
    return max(-1.0, min(1.0, 2.2 * math.sin((p * turns + off) * 2 * math.pi)))


def clips():
    f = sw
    calm = dict()
    dazed = dict(visor=GONE, woozy=HERE)
    ouch = dict(visor=GONE, wince=HERE)

    def puff(k):
        """The exhaust's smoke, k from 0 (at the lip, tiny) to 1 (gone up and thinned out)."""
        k %= 1.0
        return (0, k * 40, 0, 0, 0, -5 + k * 9, max(0.01, math.sin(min(1, k * 1.15) * math.pi) ** 0.7))

    def idle(p):
        s = servo(p)
        snap = max(0.0, f(p * 2, 1, .1)) ** 3
        return dict(
            calm, root=(0, 0, 0, 0, 0, f(p * 2, .5)), body=(4 + f(p * 2, 1.4), f(p, 2), s * 5), head=(4, 0, s * 16), jaw=(4 + f(p * 2, 6, .3), 0, 0, 0, 0, -.6 - .6 * f(p * 2, 1, .3)),
            pipe=(f(p * 4, 2.5), f(p * 4, 2, .3), 0), steam=puff(p * 2), arm_l=(f(p, 6, .2), 4 + f(p, 5, .4), 0), arm_r=(f(p, 6, .7), -4 + f(p, 5, .9), 0),
            fore_l=(f(p * 2, 6), 0, 0), fore_r=(f(p * 2, 6, .5), 0, 0), claw_l=(0, -8 + snap * 34, 0), grip_l=(0, 8 - snap * 20, 0), claw_r=(0, 8 - (1 - snap) * 26, 0), grip_r=(0, -8 + (1 - snap) * 14, 0))

    def walk(p):
        s, up = f(p, 1), abs(f(p, 1, .25))
        return dict(
            calm, root=(0, s * 5, s * 6, 0, 0, 3 * up - 1), body=(8 - up * 3, -s * 4, s * 8), head=(0, -s * 4, -s * 10), jaw=(3 * up, 0, 0, 0, 0, -1.4 * up), pipe=(-6 + up * 10, s * 5, 0), steam=puff(p * 2),
            leg_l=(-s * 34, 0, 0), shin_l=(max(0, f(p, 1, .25)) * 40, 0, 0), leg_r=(s * 34, 0, 0), shin_r=(max(0, -f(p, 1, .25)) * 40, 0, 0), arm_l=(s * 20, 5, 0), arm_r=(-s * 20, -5, 0), fore_l=(s * 8, 0, 0), fore_r=(-s * 8, 0, 0))

    def cocked(i):
        """The bolt high in his claw, the whole machine revving: shaking, smoking, jaw wide."""
        t = 1 if i % 2 else -1
        return dict(
            bolt=(0, t * 5, 0, 0, 0, 0, 1.12 + t * .1), root=(0, 0, 0, t * .7, 0, .3), body=(-8, 6, 20 + t * 1.5), head=(12, -5 + t * 1.5, -20), jaw=(9, 0, 0, 0, 0, -2.0 - t * .7),
            pipe=(t * 7, t * 6, 0), steam=(0, t * 12, 0, 0, 0, 1 + t, 1.7 + .25 * t), arm_l=(-8, 38 + t * 2, 0), fore_l=(4, -48, 0), claw_l=(0, 8, 0), grip_l=(0, -8, 0),
            arm_r=(18, -24, 0), fore_r=(30, 26 + t * 4, 0), claw_r=(0, -24, 0), grip_r=(0, 14, 0), leg_l=(6, 8, 0), leg_r=(-22, -8, 0), shin_r=(18, 0, 0))
    wind = once(40, [
        (0, dict(calm)),
        (4, dict(bolt=(0, 0, 0, 0, 0, -6, .2), root=(0, 0, 0, 0, 0, -3), body=(18, -4, -14), head=(4, 0, 12), jaw=(0, 0, 0), arm_l=(16, -14, 0), fore_l=(40, 0, 0), claw_l=(0, 22, 0), arm_r=(-14, -12, 0),
                 leg_l=(-24, 0, 0), shin_l=(36, 0, 0), leg_r=(-24, 0, 0), shin_r=(36, 0, 0), steam=(0, 0, 0, 0, 0, -3, .4))),
        *[(9 + 5 * i, cocked(i)) for i in range(6)],
    ])
    high = dict(bolt=(0, 0, 0, 0, 0, 0, 1.25), jaw=(10, 0, 0, 0, 0, -2.4), claw_l=(0, 8, 0), grip_l=(0, -8, 0))
    done = dict(calm, claw_l=(0, -26, 0), grip_l=(0, 22, 0))
    throw = once(28, [
        (0, cocked(0)),
        (6, dict(high, root=(0, 0, 0, 0, -2, 4), body=(-20, 6, 26), head=(14, -4, -24), arm_l=(-10, 66, 0), fore_l=(-26, -62, 0), arm_r=(-10, -66, 0), fore_r=(-20, 62, 0), leg_l=(-20, 6, 0), shin_l=(30, 0, 0), leg_r=(-8, -6, 0), shin_r=(24, 0, 0), pipe=(-10, 0, 0), steam=(0, 0, 0, 0, 0, 0, 1.9))),
        (10, dict(high, root=(0, 0, 0, 0, -9, -3), body=(14, 0, -10), head=(-6, 0, 8), arm_l=(-60, 40, 0), fore_l=(70, -42, 0), arm_r=(-40, -40, 0), fore_r=(60, 30, 0), leg_l=(-30, 8, 0), shin_l=(40, 0, 0), leg_r=(10, -8, 0), shin_r=(20, 0, 0), pipe=(10, 0, 0))),
        (12, dict(done, root=(0, 0, 0, 0, -10, -5), body=(26, -4, -32), head=(-14, 2, 24), jaw=(9, 0, 0, 0, 0, -2.2), arm_l=(-66, 20, 0), fore_l=(124, -20, 0), arm_r=(10, -30, 0), fore_r=(70, 30, 0), leg_l=(-40, 8, 0), shin_l=(52, 0, 0), leg_r=(6, -8, 0), shin_r=(30, 0, 0), pipe=(24, 0, 0), steam=(0, 0, 0, 0, 0, 4, 1.2))),
        (17, dict(done, root=(0, 0, 0, 0, -8, -4), body=(22, -6, -34), head=(-12, 2, 26), jaw=(2, 0, 0), arm_l=(-30, 0, 0), fore_l=(130, 0, 0), arm_r=(10, -26, 0), fore_r=(50, 26, 0), leg_l=(-34, 8, 0), shin_l=(46, 0, 0), leg_r=(4, -8, 0), shin_r=(26, 0, 0), pipe=(-12, 0, 0), steam=(0, 0, 0, 0, 0, 5, .3))),
        (24, dict(calm, body=(6, 0, 4), head=(2, 0, 0), arm_l=(10, 4, 0), fore_l=(30, 0, 0), pipe=(5, 0, 0), steam=GONE)),
        (28, dict(calm, body=(4, 0, 0), head=(4, 0, 0), jaw=(4, 0, 0, 0, 0, -.6), steam=GONE)),
    ])
    hit = once(12, [
        (0, dict(calm)),
        (1, dict(ouch, body=(-10, 0, 0))),
        (2, dict(ouch, root=(0, 0, 0, 0, 4, 1), body=(-22, 7, 14), head=(2, 16, 18, 0, 0, 3), jaw=(13, 0, 0, 0, 0, -2.4), pipe=(-24, 12, 0), steam=(0, 0, 0, 0, 0, 2, 1.8), arm_l=(-30, 44, 0), arm_r=(-30, -48, 0), fore_l=(0, -30, 0), fore_r=(0, 30, 0),
                 claw_l=(0, -30, 0), claw_r=(0, 30, 0), grip_l=(0, 20, 0), grip_r=(0, -20, 0), leg_l=(-20, 0, 0), shin_l=(20, 0, 0), leg_r=(-30, 0, 0), shin_r=(24, 0, 0))),
        (4, dict(ouch, body=(8, -4, -8), head=(6, -12, -14, 0, 0, 1), jaw=(2, 0, 0, 0, 0, -1), pipe=(18, -8, 0), arm_l=(4, 16, 0), arm_r=(4, -16, 0))),
        (7, dict(ouch, body=(-4, 2, 4), head=(4, 8, 8), pipe=(-10, 4, 0), arm_l=(0, 6, 0), arm_r=(0, -6, 0))),
        (12, dict(ouch, body=(4, 0, 0), head=(4, 0, 0))),
    ])

    def dizzy(p):
        """Short-circuited on his feet: he goes round on the spot with his head lolling, its face to the player, and his arms hanging; a jolt runs through him now and then."""
        jolt = 1 if f(p * 4, 1) > .8 else 0
        return dict(
            dazed, stars=(0, 0, -360 * p), root=(0, 0, 0, f(p, 2.5), 0, -1.5), body=(6 + f(p, 6, .25), f(p, 13), f(p, 6, .5)), head=(2 + f(p, 6, .1), f(p, 24, .86) + jolt * 6, f(p, 8, .4), 0, 0, jolt), jaw=(10 + f(p * 2, 5), 0, 0, 0, 0, -3 + f(p * 2, .8)),
            pipe=(f(p * 2, 8), 14 + f(p, 10), 0), steam=puff(p * 3), arm_l=(f(p, 12), -10 + f(p, 12, .9), 0), fore_l=(140, 20 + f(p, 12, .85), 0), arm_r=(f(p, 12, .5), 10 + f(p, 12, .9), 0), fore_r=(140, -20 + f(p, 12, .85), 0),
            claw_l=(0, -10, 0), claw_r=(0, 10, 0), leg_l=(-14 + f(p, 6), 6, 0), shin_l=(24, 0, 0), leg_r=(-14 - f(p, 6), -6, 0), shin_r=(24, 0, 0))

    def gloat(p):
        b = abs(f(p, 1))
        snap = 1 if f(p * 2, 1) > 0 else 0
        return dict(
            calm, root=(0, 0, 0, 0, 0, b * 3 - 1), body=(-10 + b * 6, f(p, 5), f(p, 7)), head=(-6 + b * 8, -f(p, 8), 0), jaw=(4 + b * 9, 0, 0, 0, 0, -.6 - b * 2.2), pipe=(b * 14 - 6, f(p, 6), 0), steam=(0, b * 20, 0, 0, 0, b * 4, .8 + b * .8),
            arm_l=(-8, 26 + b * 14, 0), fore_l=(0, -34, 0), arm_r=(-8, -26 - b * 14, 0), fore_r=(0, 34, 0), claw_l=(0, -20 + snap * 40, 0), claw_r=(0, 20 - snap * 40, 0), grip_l=(0, 12 - snap * 20, 0), grip_r=(0, -12 + snap * 20, 0),
            leg_l=(-14 + b * 12, 6, 0), shin_l=(26 - b * 24, 0, 0), leg_r=(-14 + b * 12, -6, 0), shin_r=(26 - b * 24, 0, 0))
    sat = dict(dazed, root=(0, 0, 0, 0, 0, -16.5), leg_l=(-84, 0, -30, 0, -2, 2), shin_l=(14, 0, 0), leg_r=(-84, 0, 30, 0, -2, 2), shin_r=(14, 0, 0), arm_l=(4, 6, 0), fore_l=(140, 14, 0), arm_r=(4, -6, 0), fore_r=(140, -14, 0),
               claw_l=(0, -14, 0), claw_r=(0, 14, 0))
    defeat = once(36, [
        (0, dict(dazed)),
        (3, dict(dazed, root=(0, 0, 0, 0, 0, 5), body=(-20, 8, 14), head=(0, 18, 18, 0, 0, 6), jaw=(15, 0, 0, 0, 0, -2.7), pipe=(-30, 10, 0), steam=(0, 0, 0, 0, 0, 3, 2.2), arm_l=(-20, 66, 0), fore_l=(0, -40, 0), arm_r=(-20, -66, 0), fore_r=(0, 40, 0), leg_l=(-34, 12, 0), shin_l=(30, 0, 0), leg_r=(-18, -12, 0), shin_r=(24, 0, 0))),
        (9, dict(dazed, root=(0, 0, 0, -2, 0, -1), body=(12, -14, -12), head=(8, -18, -16, 0, 0, 2), jaw=(5, 0, 0, 0, 0, -1.2), pipe=(20, -16, 0), arm_l=(10, 30, 0), arm_r=(10, -56, 0), leg_l=(-20, 0, 0), shin_l=(36, 0, 0), leg_r=(-30, 0, 0), shin_r=(40, 0, 0))),
        (15, dict(dazed, root=(0, 0, 0, 2, 0, 0), body=(-10, 16, 10), head=(-2, 22, 14, 0, 0, 3), jaw=(9, 0, 0, 0, 0, -1.8), pipe=(-10, 26, 0), arm_l=(-10, 58, 0), arm_r=(-10, -26, 0), leg_l=(-34, 0, 0), shin_l=(30, 0, 0), leg_r=(-10, 0, 0), shin_r=(30, 0, 0))),
        (21, dict(sat, stars=(0, 0, 0), root=(0, 0, 0, 0, 0, -18.5), body=(-8, 0, 0), head=(16, -6, 0, 0, 0, -1), jaw=(12, 0, 0, 0, 0, -2.4), pipe=(24, 30, 0), steam=(0, 0, 0, 0, 0, 2, 1.8))),
        (24, dict(sat, stars=(0, 0, -45), root=(0, 0, 0, 0, 0, -15), body=(6, 0, 0), head=(2, 8, 0, 0, 0, 3), jaw=(2, 0, 0, 0, 0, -1), pipe=(-8, 38, 0))),
        (29, dict(sat, stars=(0, 0, -120), body=(0, 0, 0), head=(12, 14, 0), jaw=(7, 0, 0, 0, 0, -1.4), pipe=(4, 34, 0), steam=(0, 0, 0, 0, 0, 4, .8))),
        (36, dict(sat, stars=(0, 0, -225), body=(4, 0, 0), head=(18, 18, 0), jaw=(8, 0, 0, 0, 0, -1.7), pipe=(0, 35, 0), steam=(0, 0, 0, 0, 0, 7, .1))),
    ])
    return shown_only({'idle': cycle(60, 6, idle), 'walk': cycle(20, 2, walk), 'wind': wind, 'throw': throw, 'hit': hit, 'dizzy': cycle(48, 6, dizzy), 'gloat': cycle(16, 2, gloat), 'defeat': defeat}, 'woozy', 'wince', 'stars', 'bolt')


build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), BONES, clips())
