"""What the Football Stadium's gang shares (docs/WORLD_STADIUM_2026-12-30.md): the team's striped neck scarf, cross faces,
boots with studs, and the clips of a body that walks or hops and of one that flies. Each member's own script models it and says
how its own loose parts (a tail, a tongue, a cloth) trail behind. Pictures pixels: 256 box, x right, y down, z toward the eye."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import BossModel, over  # noqa: E402,F401
from rigkit import *  # noqa: E402,F403
from mathutils import Vector  # noqa: E402,F401

PINK, SKY, CREAM, PATCH = '#ef5f96', '#4aa6de', '#fbf1dc', '#ffc93c'
MOUTH, TOOTH, BOOT, BOOT_LT = '#5c2034', '#fff6dc', '#2c3050', '#4c5480'
TURN = 2 * math.pi


def neck(m, y, r, thick=8.0, flat=0.85, knot=True, cx=128, cz=0.0):
    """The team's scarf: a ring in pink and cream, a knot, two short ends."""
    n = 10
    m.tube([(cx + math.sin(a) * r, y + 3 * math.cos(a), cz + math.cos(a) * r * flat, thick) for a in (TURN * j / n for j in range(n))],
           lambda i, j: PINK if i % 2 else CREAM, 5, 1.0, True)
    if not knot:
        return
    f = cz + r * flat + thick * 0.6
    m.ball((cx, y + 7, f), (thick, thick, thick * 0.8), PATCH, 6, 4)
    for s in (-1, 1):
        m.tube([(cx + s * 2, y + 8, f - 1, 4.5), (cx + s * 9, y + 20, f + 1, 6), (cx + s * 12, y + 31, f, 5.5)],
               lambda i, j: CREAM if i % 2 else PINK, 5, 0.45)


def cross_eyes(m, on, y, dx, r=10.0, cx=128, look=0.0, brow='#1f2138', tilt=24, lid=None):
    """Two white eyes under a V of heavy brows."""
    for s in (-1, 1):
        p = on.front(cx + s * dx, y, -r * 0.1)
        m.ball(p, (r, r * 1.1, r * 0.6), WHITE, 8, 5)
        m.ball((p[0] - s * r * 0.2 + look, p[1] + r * 0.2, p[2] + r * 0.42), (r * 0.45, r * 0.55, r * 0.28), INK, 6, 3)
        if lid:
            m.box((p[0], p[1] - r * 0.62, p[2] + r * 0.3), (r * 2.2, r * 0.7, r * 0.8), lid, 1, (0, 0, -s * tilt * 0.6))
        m.box((p[0] + s * r * 0.15, p[1] - r * 1.15, p[2] + r * 0.45), (r * 2.8, r * 0.85, r * 0.9), brow, 1.5, (0, 0, -s * tilt))


def grin(m, on, x, y, w, h, teeth=4, lift=1.0, sly=0.0):
    """A wide open grin: a dark hollow, its lip and a row of teeth. `sly`: one corner higher."""
    pts = []
    for i in range(9):
        k = i / 4 - 1
        pts.append((x + k * w, y - h * 0.1 + abs(k) ** 1.6 * -h * 0.55 - sly * k * h, y + h * (1 - k * k) - abs(k) * h * 0.4 - sly * k * h))
    m.decal(on, pts, MOUTH, lift, 2)
    m.tube([(*on.front(px, t, lift + 0.3), 2.0) for px, t, _ in pts], INK, 4)
    for i in range(teeth):
        k = (i + 0.5) / teeth * 1.5 - 0.75
        ty = y - h * 0.1 - abs(k) ** 1.6 * h * 0.55 - sly * k * h
        p = on.front(x + k * w, ty + h * 0.2, lift + 0.8)
        m.box(p, (w * 1.3 / teeth, h * 0.42, 3), TOOTH, 0)


def spike(m, b, e, r, colour, sides=4):
    """A quill (or a tooth): a plain point from `b` to `e`."""
    b, e = Vector(b), Vector(e)
    d = (e - b).normalized()
    u = d.cross(Vector((0.1, 0.2, 1))).normalized()
    w = d.cross(u)
    m.rings([[tuple(b + (u * math.cos(t) + w * math.sin(t)) * r) for t in (TURN * j / sides for j in range(sides))], [tuple(e)]], colour)


def leg(m, s, x0, x1, top, foot, colour, r=11.0, boot=BOOT, size=1.0, z=0.0):
    """A leg with a sock band and a football boot: studs under it."""
    m.tube([(x0, top, z, r), (x1, foot - 16 * size, z + 8, r * 0.88)], colour, 6)
    m.tube([(x1, foot - 21 * size, z + 8, r * 1.06), (x1, foot - 14 * size, z + 8, r * 1.06)], CREAM, 6)
    m.ball((x1 + s * 1, foot - 6 * size, z + 16), (13 * size, 9 * size, 20 * size), boot, 8, 4)
    m.box((x1 + s * 1, foot - 1.5 * size, z + 16), (22 * size, 4 * size, 34 * size), CREAM, 1)


def trail(kin, p, k):
    """Loose parts swinging: `kin` is bone -> (degrees about x, y, z, how late in the cycle)."""
    return {n: (sw(p, a * k, o), sw(p, b * k, o + 0.12), sw(p, c * k, o + 0.2)) for n, (a, b, c, o) in kin.items()}


def flung(kin, k):
    return {n: (a * k, b * k, c * k) for n, (a, b, c, _) in kin.items()}


def walkers(kin, hop=False, lean=6, stride=40, rise=4, swing=34, arms=6, roll=6, head=True, extra=None, strike=None):
    """Clips of a body on two legs. `kin`: its loose parts; `extra(clip, p)`: more pose for a cycle; `strike`: its own attack."""
    more = extra or (lambda clip, p: {})
    H = (lambda **k: k) if head else (lambda **k: {})

    def idle(p):
        return over(dict(body=(sw(p, 2), sw(p, 2.4, .2), 0, 0, 0, -0.7 - 0.7 * sw(p)), arm_l=(sw(p, 5), arms + sw(p, 5, .2), 0), arm_r=(sw(p, 5, .5), -arms + sw(p, 5, .7), 0)),
                    H(head=(sw(p, 3, .2), sw(p, 4, .4), sw(p, 11, .1))), trail(kin, p, 1), more('idle', p))

    def go(k, name):
        def f(p):
            s = sw(p)
            if hop:
                air, land = max(0.0, s), max(0.0, -s)
                b = dict(body=(lean * k + air * 8 - land * 5, sw(p, roll, .25), sw(p, roll, .5), 0, 0, rise * 1.6 * k * air - 2.6 * land),
                         leg_l=(-34 * air * k + 22 * land, 6 * air, 0, 0, 0, 1.6 * air), leg_r=(-26 * air * k + 22 * land, -6 * air, 0, 0, 0, 1.6 * air),
                         arm_l=(-10 * air, arms + 66 * air - 12 * land, 0), arm_r=(-10 * air, -arms - 66 * air + 12 * land, 0))
            else:
                b = dict(body=(lean * k, sw(p, roll), sw(p, roll, .1), 0, 0, rise * k * abs(sw(p, 1, .25))),
                         leg_l=(s * stride * k, 0, 0, 0, 0, max(0.0, s) * 3), leg_r=(-s * stride * k, 0, 0, 0, 0, max(0.0, -s) * 3),
                         arm_l=(-s * swing * k, arms + 4 * k, 0), arm_r=(s * swing * k, -arms - 4 * k, 0))
            return over(b, H(head=(-lean * 0.6 * k, -sw(p, roll * 0.7), -sw(p, roll, .1))), trail(kin, p, 1 + k), more(name, p))
        return f
    hit = once(10, [
        (0, {}),
        (2, over(dict(body=(-28, 6, 12, 0, 1, 3), arm_l=(20, 112, 0), arm_r=(20, -104, 0), leg_l=(-16, 0, 0), leg_r=(-30, 0, 0)), H(head=(-30, 0, 18)), flung(kin, -2.6))),
        (5, over(dict(body=(16, -4, -6), arm_l=(-10, 36, 0), arm_r=(-10, -36, 0)), H(head=(18, 0, -10)), flung(kin, 2.0))),
        (10, {}),
    ])

    def dizzy(p):
        return over(dict(body=(sw(p, 10), sw(p, 12, .25), sw(p, 10, .5), 0, 0, -1), arm_l=(sw(p, 20), 22 + sw(p, 16, .3), 0), arm_r=(sw(p, 20, .5), -22 + sw(p, 16, .8), 0),
                         leg_l=(sw(p, 12), 0, 0), leg_r=(sw(p, 12, .5), 0, 0)), H(head=(sw(p, 16), sw(p, 20, .25), sw(p, 26, .5))), trail(kin, p, 2.2), more('dizzy', p))
    defeat = once(24, [
        (0, {}),
        (3, over(dict(body=(-30, 10, 16, 0, 0, 7), arm_l=(30, 132, 0), arm_r=(30, -124, 0), leg_l=(-50, 0, 0), leg_r=(-24, 0, 0)), H(head=(-34, 0, 22)), flung(kin, -3.4))),
        (8, over(dict(body=(-14, 22, -20, 0, 0, 4), arm_l=(-30, 74, 0), arm_r=(-30, -90, 0), leg_l=(-18, 0, 0), leg_r=(-58, 0, 0)), H(head=(-8, 0, -26)), flung(kin, 3))),
        (15, over(dict(body=(-22, -10, 14, 0, 0, 3), arm_l=(20, 104, 0), arm_r=(20, -96, 0), leg_l=(-52, 0, 0), leg_r=(-26, 0, 0)), H(head=(12, 0, 16)), flung(kin, -2.4))),
        (24, over(dict(body=(-26, 0, 0, 0, 0, 1), arm_l=(10, 58, 0), arm_r=(10, -58, 0), leg_l=(-42, 0, 0), leg_r=(-40, 0, 0)), H(head=(24, 0, 4)), flung(kin, 1))),
    ])
    attack = strike or once(18, [
        (0, {}),
        (6, over(dict(body=(-18, 0, 10, 0, 0, -2), arm_l=(-20, 60, 0), arm_r=(-20, -120, 0), leg_l=(-10, 0, 0), leg_r=(-10, 0, 0)), H(head=(-16, 0, -6)), flung(kin, -1.6))),
        (10, over(dict(body=(26, 0, -14, 0, 0, 2), arm_l=(40, 10, 0), arm_r=(66, -20, 0)), H(head=(16, 0, 8)), flung(kin, 2))),
        (18, {}),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(16, 2, go(1.0, 'walk')), 'run': cycle(12 if not hop else 10, 2, go(1.5, 'run')),
            'hit': hit, 'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}


def flyers(kin, beat, length=12, step=1, lean=16, bob=1.6, head=False, strike=None, slow=None):
    """Clips of a body in the air: `beat(p, k)` is its wings (or its wave) at strength `k`."""
    H = (lambda **k: k) if head else (lambda **k: {})
    wide = slow or length

    def idle(p):
        return over(dict(body=(sw(p, 3), sw(p, 5, .25), sw(p, 4, .5), 0, 0, bob * sw(p, 1, .25))), H(head=(sw(p, 4, .1), 0, sw(p, 9))), beat(p, 1), trail(kin, p, 1))

    def fly(p):
        return over(dict(body=(lean, sw(p, 5), sw(p, 4, .3), 0, 0, bob * sw(p, 1, .25))), H(head=(-lean * .7, 0, sw(p, 4))), beat(p, 1.25), trail(kin, p, 1.6))
    hit = once(10, [
        (0, beat(0, 1)),
        (2, over(dict(body=(-34, 14, 12, 0, 0, 4)), H(head=(-36, 0, 20)), beat(.25, 2), flung(kin, -2.6))),
        (5, over(dict(body=(18, -10, -8)), H(head=(20, 0, -10)), beat(.6, 1), flung(kin, 2))),
        (10, beat(0, 1)),
    ])

    def dizzy(p):
        return over(dict(body=(sw(p, 14), sw(p, 18, .25), sw(p, 22, .5), 0, 0, 1)), H(head=(sw(p, 22), sw(p, 22, .25), sw(p, 26, .5))), beat(p, .8), trail(kin, p, 2.4))
    defeat = once(24, [
        (0, beat(0, 1)),
        (3, over(dict(body=(-40, 30, 60, 0, 0, 8)), H(head=(-36, 0, 20)), beat(.25, 2), flung(kin, -3.4))),
        (8, over(dict(body=(-30, -30, 190)), H(head=(20, 0, -26)), beat(.7, 1.6), flung(kin, 3))),
        (16, over(dict(body=(-20, 26, 330)), H(head=(-10, 0, 26)), beat(.3, 1.4), flung(kin, -2.6))),
        (24, over(dict(body=(-26, 0, 400)), H(head=(24, 0, 0)), beat(.8, .7), flung(kin, 1))),
    ])
    attack = strike or once(18, [
        (0, beat(0, 1)),
        (6, over(dict(body=(-26, 0, 0, 0, 0, 2)), H(head=(-18, 0, 0)), beat(.25, 1.6), flung(kin, -2))),
        (10, over(dict(body=(30, 0, 0, 0, 0, -1)), H(head=(16, 0, 0)), beat(.7, 1), flung(kin, 2.4))),
        (18, beat(0, 1)),
    ])
    return {'idle': cycle(wide, step, idle), 'fly': cycle(length, step, fly), 'hit': hit, 'dizzy': cycle(wide, step, dizzy), 'defeat': defeat, 'attack': attack}


def done(build, bones, clips):
    build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), bones, clips)
