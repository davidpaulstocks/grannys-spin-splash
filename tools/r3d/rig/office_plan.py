"""What the Office's gang share (docs/WORLD_OFFICE_2026-12-30.md): the gang's red tie and V brow, office faces, and one set of clips
that each member bends to its own way of getting about (walk, hop, roll, fly). Drawn in picture pixels (256 box, x right, y down, z to the eye).
A pose may name a bone a member has not got: it is left out."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

TIE, TIE_DK, TIE_LT = '#d9363e', '#a3222f', '#f06a5e'
METAL, METAL_DK, METAL_LT = '#a9b3c2', '#76819a', '#cfd7e2'
PAPER, PAPER_DK, RULE = '#fbf7ea', '#dcd6c4', '#8fb7da'
RUBBER = '#3b3f55~rubber'


def tie(m, x, y, z, s=1.0, collar=0.0):
    """The gang's red tie: a knot and a long pointed blade with a lit stripe. `collar`: half the width of a white collar behind it."""
    if collar:
        for k in (-1, 1):
            m.plate([(x, y + 5 * s, z + 1), (x + k * collar, y - 7 * s, z - 5), (x + k * collar * 0.75, y + 9 * s, z - 2)][::k], 5, WHITE, 0)
    m.box((x, y + 4 * s, z + 3), (15 * s, 12 * s, 9 * s), TIE_DK, 2)
    m.plate([(x - 5 * s, y + 9 * s, z + 5), (x + 5 * s, y + 9 * s, z + 5), (x + 12 * s, y + 40 * s, z + 7), (x, y + 54 * s, z + 7), (x - 12 * s, y + 40 * s, z + 7)], 6, TIE, 1)
    for k in (0, 1):
        a = y + (20 + 14 * k) * s
        m.strip((x - (6 + 2 * k) * s, a + 6 * s, z + 6.6 + k * 0.4), (x + (6 + 2 * k) * s, a - 2 * s, z + 6.6 + k * 0.4), 4 * s, TIE_LT, 1.2)


def eye(m, x, y, z, r, s, look=(0, 2), white=WHITE, tilt=24, brow=1.0):
    """One goggling eye and its half of the gang's V brow. `s` -1 the left one, 1 the right."""
    m.ball((x, y, z), (r, r * 1.08, r * 0.62), white, 9, 5)
    m.ball((x - s * r * 0.18 + look[0], y + look[1], z + r * 0.5), (r * 0.44, r * 0.52, r * 0.24), INK, 6, 3)
    m.ball((x - s * r * 0.18 + look[0] - r * 0.15, y + look[1] - r * 0.2, z + r * 0.72), r * 0.13, WHITE, 4, 2)
    if brow:
        m.box((x + s * r * 0.1, y - r * 1.02, z + r * 0.45), (r * 2.7 * brow, r * 0.72, r * 0.72), INK, 0, (0, 0, -s * tilt))


def eyes(m, x, y, z, gap, r, **kw):
    for s in (-1, 1):
        eye(m, x + s * gap, y, z, r, s, **kw)


def fang(m, x, y, z, w, h, colour=WHITE, d=None):
    """One pointed tooth, its root at y and its point `h` further down (or up)."""
    d = d or w * 0.6
    a = [(x - w / 2, y, z + d / 2), (x + w / 2, y, z + d / 2), (x + w / 2, y, z - d / 2), (x - w / 2, y, z - d / 2), (x, y + h, z)]
    m.raw(a, [(0, 1, 2, 3), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], colour)


def fangs(m, x, y, z, wide, n, h, bow=0.0, colour=WHITE):
    """A row of teeth `wide` across; `bow` bends the row's ends toward the root."""
    w = wide / n
    for i in range(n):
        k = (i + 0.5) / n * 2 - 1
        fang(m, x + k * wide / 2, y - bow * k * k, z - abs(k) * abs(bow) * 0.4, w * 0.96, h * (1 - 0.25 * abs(k)), colour)


def limb(m, pts, colour, sides=6):
    m.tube(pts, colour, sides)


def shoe(m, x, y, z, s, colour='#4a3a4c~leather', k=1.0):
    """A clerk's black shoe with a pale sole."""
    m.ball((x + s * 2, y, z + 10 * k), (13 * k, 9 * k, 20 * k), colour, 8, 4)
    m.box((x + s * 2, y + 7 * k, z + 10 * k), (22 * k, 4, 36 * k), '#e9dcc0', 0)


def fist(m, x, y, z, r, colour):
    m.ball((x, y, z), (r, r * 1.05, r), colour, 7, 4)


def bend(p, amp, off=0.0):
    return math.sin((p + off) * 2 * math.pi) * amp


def lay(*poses):
    """Several poses laid together."""
    out = {}
    for pose in poses:
        for n, v in pose.items():
            v = tuple(v) + (0,) * (6 - len(v))
            out[n] = tuple(a + b for a, b in zip(out[n], v)) if n in out else v
    return out


def clips(way='walk', snap=0.0, up=4.0, lean=4.0, stride=42.0, arms=36.0, tail=10.0, own=None, throw=None, over_the_top=1.0, flap=52.0, extra=None):
    """The seven clips. `way` how it gets about; `snap` how far its lid or jaw claps as it goes (degrees); `own(p, busy)` more of a pose for any looping
    clip; `throw` the attack's (wind, let go) poses in place of the usual slam; `extra(name)` more for a held pose."""
    more = own or (lambda p, busy: {})
    held = extra or (lambda name: {})

    def idle(p):
        s = {} if way == 'fly' else dict(body=(bend(p, 1.6), bend(p, 2.4, .1), bend(p, 3), 0, 0, -0.6 + 0.6 * math.cos(p * 4 * math.pi)))
        return lay(s, dict(top=(-snap * 0.16 * (1 + bend(2 * p, 1)), bend(p, 3), bend(p, 5, .2)), arm_l=(bend(p, 4), 4 + bend(p, 5, .2), 0), arm_r=(bend(p, 4, .5), -4 + bend(p, 5, .7), 0),
                           tail=(bend(p, tail * .5), bend(p, tail, .2), 0), tie=(bend(p, 4), bend(p, 6, .3), 0)), fly(p, 0.7, 2.0) if way == 'fly' else {}, more(p, 0))

    def fly(p, hard, bob):
        w = math.sin(p * 4 * math.pi)
        return dict(body=(-4 + 5 * hard * w, bend(p, 5), bend(p, 6, .2), 0, 0, -bob * w), arm_l=(0, flap * hard * w, 0), arm_r=(0, -flap * hard * w, 0),
                    top=(bend(p, 4), 0, bend(p, 5)), tail=(12 * w, bend(p, tail), 0), leg_l=(14 + 10 * w, 0, 0), leg_r=(14 - 10 * w, 0, 0), tie=(20 + 16 * w, bend(p, 10), 0))

    def walk(k):
        def f(p):
            s = bend(p, 1)
            return dict(body=(lean * k, bend(p, 6), bend(p, 8), 0, 0, up * k * abs(bend(p, 1, .25))), top=(-snap * abs(bend(p, 1)) - lean * .5, -bend(p, 4), -bend(p, 5)),
                        leg_l=(s * stride * k, 0, 0, 0, 0, max(0.0, s) * 3), leg_r=(-s * stride * k, 0, 0, 0, 0, max(0.0, -s) * 3),
                        arm_l=(-s * arms * k, 8 + bend(p, 6, .25), 0), arm_r=(s * arms * k, -8 + bend(p, 6, .75), 0), tail=(bend(2 * p, tail), bend(p, tail * 1.6, .1), 0), tie=(8 * k + bend(2 * p, 10), bend(p, 12, .2), 0))
        return f

    def hop(k):
        def f(p):
            air, land = max(0.0, bend(p, 1)), max(0.0, -bend(p, 1))
            return dict(body=(bend(p, 8 * k) + lean * k, bend(p, 5), bend(p, 6, .25), 0, 0, 1.9 * up * k * air - 3 * land), top=(-snap * air + 12 * land, bend(p, 5), 0),
                        leg_l=(-30 * air + 22 * land, 0, 0, 0, 0, 2 * air), leg_r=(-30 * air + 22 * land, 0, 0, 0, 0, 2 * air), arm_l=(0, 12 + 58 * air - 18 * land, 0), arm_r=(0, -12 - 58 * air + 18 * land, 0),
                        tail=(-tail * air + tail * land, bend(p, tail), 0), tie=(-26 * air + 12 * land, 0, 0))
        return f

    def roll(k):
        def f(p):
            return dict(body=(lean * k + bend(2 * p, 2 * k), bend(p, 5 * k), bend(p, 7, .2), 0, 0, 0.7 * k * abs(bend(2 * p, 1))), top=(-snap * abs(bend(p, 1)), bend(p, 6, .1), 0),
                        arm_l=(-20 * k + bend(p, 14), 16 + bend(2 * p, 8), 0), arm_r=(-20 * k + bend(p, 14, .5), -16 + bend(2 * p, 8, .5), 0), tail=(bend(2 * p, tail), bend(p, tail, .2), 0), tie=(14 * k + bend(2 * p, 8), bend(p, 8), 0))
        return f
    go = {'walk': walk, 'hop': hop, 'roll': roll}.get(way)
    b = over_the_top
    wind, out = throw or (
        dict(body=(-14, 0, 16, 0, 0, -1), top=(-snap * 1.3 - 14, 0, -6), arm_r=(-20, -140, 0), arm_l=(-10, 60, 0), leg_l=(10, 0, 0), leg_r=(-10, 0, 0), tie=(-20, 0, 0)),
        dict(body=(24, 0, -18, 0, -2, 2), top=(12, 0, 8), arm_r=(60, -28, 0), arm_l=(40, 18, 0), tie=(50, 0, 0)))
    attack = once(18, [(0, held('rest')), (5, lay(wind, held('wind'))), (7, lay(wind, held('wind'), dict(body=(-3, 0, 2)))), (10, lay(out, held('out'))), (13, {n: tuple(a * .4 for a in v) for n, v in out.items()}), (18, held('rest'))])
    knock = dict(body=(-28 * b, 0, 10, 0, 0, 3), top=(-34 - snap, 0, 14), arm_l=(0, 100, 0), arm_r=(0, -100, 0), leg_l=(-24, 0, 0), leg_r=(-14, 0, 0), tail=(-30, 20, 0), tie=(-60, 20, 0))
    hit = once(10, [(0, {}), (2, lay(knock, held('hit'))), (5, dict(body=(14, 0, -6), top=(14, 0, -8), arm_l=(0, 36, 0), arm_r=(0, -36, 0), tie=(30, 0, 0))), (10, {})])

    def dizzy(p):
        return lay(dict(body=(bend(p, 10), bend(p, 13, .25), bend(p, 9, .5), 0, 0, -1), top=(-snap * .5 + bend(p, 14), bend(p, 16, .25), bend(p, 22, .5)), arm_l=(bend(p, 20), 18 + bend(p, 14, .3), 0), arm_r=(bend(p, 20, .5), -18 + bend(p, 14, .8), 0),
                        leg_l=(bend(p, 12), 0, 0), leg_r=(bend(p, 12, .5), 0, 0), tail=(bend(p, 14), bend(p, 18, .3), 0), tie=(bend(p, 14), bend(p, 20, .2), 0)), more(p, 2))
    defeat = once(24, [
        (0, {}),
        (3, lay(dict(body=(-34 * b, 0, 16, 0, 0, 6), top=(-50 - snap, 0, 24), arm_l=(20, 130, 0), arm_r=(20, -125, 0), leg_l=(-44, 0, 0), leg_r=(-24, 0, 0), tail=(-40, 30, 0), tie=(-80, 20, 0)), held('fall'))),
        (8, lay(dict(body=(-14 * b, 16, -22, 0, 0, 3), top=(-20, 0, -30), arm_l=(-30, 80, 0), arm_r=(-30, -90, 0), leg_l=(-20, 0, 0), leg_r=(-54, 0, 0), tail=(10, -30, 0), tie=(-20, -30, 0)), held('fall'))),
        (15, lay(dict(body=(-22 * b, -10, 14, 0, 0, 3), top=(-34, 0, 20), arm_l=(20, 105, 0), arm_r=(20, -95, 0), leg_l=(-48, 0, 0), leg_r=(-26, 0, 0), tail=(-20, 26, 0), tie=(-50, 20, 0)), held('fall'))),
        (24, lay(dict(body=(-24 * b, 0, 0, 0, 0, 1), top=(-20 - snap * .6, 0, 6), arm_l=(10, 56, 0), arm_r=(10, -56, 0), leg_l=(-38, 0, 0), leg_r=(-36, 0, 0), tie=(-30, 0, 0)), held('fall'))),
    ])
    out = {'idle': cycle(36, 3, idle), 'hit': hit, 'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}
    if way == 'fly':
        out['fly'] = cycle(16, 1, lambda p: lay(fly(p, 1.0, 3.0), more(p, 1)))
    else:
        out['walk'] = cycle(16, 2, lambda p: lay(go(1.0)(p), more(p, 1)))
        out['run'] = cycle(12, 1, lambda p: lay(go(1.5)(p), more(p, 1)))
    return out


def ends(build, bones, made):
    """The end of every member's script."""
    build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), bones, made)
