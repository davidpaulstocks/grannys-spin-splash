"""What the Disco's ten creatures share (docs/WORLD_DISCO_2026-12-30.md): Count Glitterball's gang look (a thick V brow, a
hot pink bow tie with a gold star), a cross face, platform shoes, and one maker of the seven clips. A creature gives its
gait and `extra(kind, v)`, the moves of the bones only it has: `v` is the turn of a looping clip (0 to 1), or how far a
one-shot is (hit and defeat: 1 the blow, below 0 the rebound; attack: -1 wound up, 1 let go)."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

PINK, PINK_DK, CYAN, LIME, VIOLET, VIOLET_DK, AMBER = '#ff4f9e', '#c22d78', '#45d6ee', '#b7ec4a', '#7c4fd0', '#4d2f92', '#ffb52e'
CHROME, CHROME_DK, CREAM, DARK = '#d5dcec', '#8d97b4', '#fff3d6', '#2b2547'


def ring(m, y, r, thick, colour, depth=0.9, n=10, z=0.0, x=128, sides=4):
    """A band round an upright body."""
    m.tube([(x + math.sin(a) * r, y, z + math.cos(a) * r * depth, thick) for a in (2 * math.pi * j / n for j in range(n))], colour, sides, 1.0, True)


def star(m, x, y, z, r, colour=GOLD, thick=4.0, turn=0.0):
    """A five-pointed star facing the eye."""
    pts = []
    for k in range(10):
        a = math.radians(turn + k * 36)
        q = r * (0.46 if k % 2 else 1)
        pts.append((x + math.sin(a) * q, y - math.cos(a) * q, z))
    m.plate(pts, thick, colour, 0)


def bowtie(m, x, y, z, w=1.0):
    """The gang's bow tie, a gold star for its knot."""
    for s in (-1, 1):
        m.solid([(x + s * 3 * w, y - 4 * w, z + 3), (x + s * 3 * w, y + 4 * w, z + 3), (x + s * 21 * w, y - 12 * w, z + 2), (x + s * 21 * w, y + 12 * w, z + 2),
                 (x + s * 3 * w, y - 4 * w, z - 5), (x + s * 3 * w, y + 4 * w, z - 5), (x + s * 21 * w, y - 12 * w, z - 6), (x + s * 21 * w, y + 12 * w, z - 6)],
                [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], PINK)
    star(m, x, y, z + 7, 8.5 * w, GOLD, 5)


def cross_eyes(m, at, gap, r, tilt=24, brow=INK, white=WHITE, look=(0, 2), pupil=INK):
    """Two cross eyes at (x, y, z), `gap` px either side, under a thick V brow."""
    x, y, z = at
    for s in (-1, 1):
        m.ball((x + s * gap, y, z), (r, r * 1.1, r * 0.55), white, 8, 4)
        m.ball((x + s * (gap - 1.5) + look[0], y + look[1], z + r * 0.42), (r * 0.45, r * 0.55, r * 0.3), pupil, 5, 3)
        m.box((x + s * (gap + 1), y - r * 1.02, z + r * 0.45), (r * 2.9, r * 0.85, r * 0.8), brow, 0, (0, 0, -s * tilt))


def grin(m, x, y, z, w, h, n=6, gap='#4a1420', tooth=CREAM, bend=0.0):
    """A toothy grin on a flat face: a dark mouth, its teeth in one row."""
    m.ball((x, y, z), (w, h, 4), gap, 10, 4)
    for i in range(n):
        k = (i + 0.5) / n * 2 - 1
        t = math.sqrt(max(0.0, 1 - k * k))
        m.box((x + k * w * 0.86, y - h * 0.12 * t + bend * k * k, z + 3.4), (w * 1.55 / n, h * 1.15 * max(0.35, t), 3), tooth, 0)


def shoe(m, x, y, z, s, colour, sole=CREAM):
    """A platform shoe, its toe to the eye."""
    m.ball((x + s, y, z + 6), (13, 10, 19), colour, 8, 4)
    m.box((x + s, y + 9, z + 6), (24, 8, 36), sole, 0)


def fist(m, x, y, z, r, colour):
    m.ball((x, y, z), (r, r, r), colour, 7, 4)


SPLIT = ('arm_l', 'arm_r', 'leg_l', 'leg_r', 'head')


def disco_clips(bones, gait='walk', extra=None, up=3.0, beat=1.0, fly=False):
    """The clips of one creature: `gait` walk, hop, skate, slither or fly; `beat`: how big the groove is."""
    def fit(kind, v, *poses):
        out = {}
        for p in (*poses, extra(kind, v) if extra else {}):
            for n, q in p.items():
                if n not in bones:
                    continue
                q = tuple(q) + (0,) * (6 - len(q))
                out[n] = tuple(a + b for a, b in zip(out[n], q)) if n in out else q
        return out

    def idle(p):
        # It never stands still: a side-step groove on the beat, hips one way and head the other.
        d = abs(math.sin(p * 2 * math.pi))
        return fit('idle', p, dict(
            body=(0, sw(p, 6 * beat), sw(p, 7 * beat, .1), sw(p, 1.4 * beat), 0, -1.6 * d * beat), head=(3 * d, sw(p, -8 * beat), sw(p, 10 * beat, .1)),
            arm_l=(sw(p, 12, .1), 14 + sw(p, 16 * beat), 0), arm_r=(sw(p, -12, .1), -14 + sw(p, 16 * beat), 0),
            leg_l=(0, sw(p, -6 * beat), 0, 0, 0, 1.4 * d * beat), leg_r=(0, sw(p, -6 * beat), 0, 0, 0, 1.4 * d * beat)))

    def walk(rate, lean):
        def f(p):
            s = sw(p)
            return fit('walk', p, dict(
                body=(lean, sw(p, 7), sw(p, 9), 0, 0, up * rate * abs(sw(p, 1, .25))), head=(-lean * .6, sw(p, -5), sw(p, -8)),
                leg_l=(s * 40 * rate, 0, 0, 0, 0, max(0.0, s) * 3), leg_r=(-s * 40 * rate, 0, 0, 0, 0, max(0.0, -s) * 3),
                arm_l=(-s * 40 * rate, 14, 0), arm_r=(s * 40 * rate, -14, 0)))
        return f

    def hop(rate):
        def f(p):
            air, land = max(0.0, sw(p)), max(0.0, -sw(p))
            return fit('walk', p, dict(
                body=(rate * (6 * land - 6 * air), sw(p, 5 * rate, .1), 0, 0, 0, up * 2.2 * rate * air - 2.5 * land), head=(10 * land - 12 * air, 0, 0),
                arm_l=(0, 20 + 70 * air, 0), arm_r=(0, -20 - 70 * air, 0), leg_l=(-26 * air + 14 * land, 0, 0, 0, 0, 1.5 * air), leg_r=(-14 * air + 14 * land, 0, 0, 0, 0, 1.5 * air)))
        return f

    def skate(rate):
        def f(p):
            s = sw(p)
            return fit('walk', p, dict(
                body=(10 * rate, s * 13, s * 16, s * 2, 0, 1.2 * abs(sw(p, 1, .25))), head=(-6 * rate, -s * 9, -s * 14),
                leg_l=(max(0.0, s) * 46 * rate, max(0.0, s) * 22, 0), leg_r=(max(0.0, -s) * 46 * rate, -max(0.0, -s) * 22, 0),
                arm_l=(-s * 50, 30, 0), arm_r=(s * 50, -30, 0)))
        return f

    def flight(p):
        return fit('fly', p, dict(body=(12, sw(p, 5), 0, 0, 0, sw(p, 1.6, .25)), head=(-10, 0, sw(p, 4)), arm_l=(20, 20, 0), arm_r=(20, -20, 0), leg_l=(26 + sw(p, 8), 0, 0), leg_r=(26 - sw(p, 8), 0, 0)))

    def dizzy(p):
        return fit('dizzy', p, dict(
            body=(sw(p, 10), sw(p, 13, .25), sw(p, 12, .5), 0, 0, -1), head=(sw(p, 20), sw(p, 22, .25), sw(p, 30, .5)),
            arm_l=(sw(p, 20), 22 + sw(p, 16, .3), 0), arm_r=(sw(p, 20, .5), -22 + sw(p, 16, .8), 0), leg_l=(sw(p, 13), 0, 0), leg_r=(sw(p, 13, .5), 0, 0)))
    shots = lambda kind, rows: [(f, fit(kind, v, p)) for f, v, p in rows]
    hit = once(10, shots('hit', [
        (0, 0, dict(body=(0, 0, 0))),
        (2, 1, dict(body=(-28, 6, 12, 0, 0, 3), head=(-36, 0, 14), arm_l=(0, 112, 0), arm_r=(0, -112, 0), leg_l=(-24, 0, 0), leg_r=(-14, 0, 0))),
        (5, -.5, dict(body=(15, -3, -6), head=(20, 0, -8), arm_l=(0, 40, 0), arm_r=(0, -40, 0))),
        (10, 0, dict(body=(0, 0, 0)))]))
    defeat = once(24, shots('defeat', [
        (0, 0, dict(body=(0, 0, 0))),
        (3, 1, dict(body=(-34, 10, 24, 0, 0, 7), head=(-36, 0, 22), arm_l=(30, 130, 0), arm_r=(30, -120, 0), leg_l=(-46, 0, 0), leg_r=(-24, 0, 0))),
        (8, -.6, dict(body=(-14, 16, -40, 0, 0, 3), head=(-10, 0, -24), arm_l=(-30, 74, 0), arm_r=(-30, -84, 0), leg_l=(-20, 0, 0), leg_r=(-56, 0, 0))),
        (15, .7, dict(body=(-22, -10, 26, 0, 0, 3), head=(10, 0, 16), arm_l=(20, 106, 0), arm_r=(20, -96, 0), leg_l=(-48, 0, 0), leg_r=(-26, 0, 0))),
        (24, .3, dict(body=(-24, 0, 0, 0, 0, 1), head=(24, 0, 8), arm_l=(10, 56, 0), arm_r=(10, -56, 0), leg_l=(-38, 0, 0), leg_r=(-38, 0, 0)))]))
    attack = once(18, shots('attack', [
        (0, 0, dict(body=(0, 0, 0))),
        (6, -1, dict(body=(-18, 0, 16, 0, 0, -2), head=(-14, 0, -8), arm_r=(-20, -155, 0), arm_l=(0, 46, 0), leg_l=(10, 0, 0), leg_r=(-10, 0, 0))),
        (10, 1, dict(body=(28, 0, -20, 0, 0, 2), head=(16, 0, 8), arm_r=(74, -28, 0), arm_l=(0, 14, 0))),
        (13, .4, dict(body=(11, 0, -7), head=(7, 0, 0), arm_r=(30, -10, 0))),
        (18, 0, dict(body=(0, 0, 0)))]))
    out = {'idle': cycle(24, 2, idle), 'hit': hit, 'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}
    if fly:
        return {**out, 'fly': cycle(12, 1, flight)}
    go = {'walk': (walk(1.0, 4), walk(1.4, 13)), 'hop': (hop(1.0), hop(1.4)), 'skate': (skate(1.0), skate(1.4))}[gait]
    n = (24, 16) if gait == 'skate' else (16, 12)
    return {**out, 'walk': cycle(n[0], 2, go[0]), 'run': cycle(n[1], 2, go[1])}


def finish_rig(build, bones, clips):
    build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), bones, clips)
