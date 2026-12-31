"""Flattener: the groundsman's heavy roller, iron all through, pushing itself. The drum turns, the hood glowers. 6 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

IRON, IRON_DK, IRON_LT, RUST, GREEN, GREEN_DK = '#8d94a8', '#5d6380', '#c2c9d8', '#b5653a', '#3f8a5c', '#2b6447'
BONES = {
    'body': ((128, 236, 0), (128, 150, 0), None),
    'drum': ((128, 184, 0), (128, 150, 0), 'body'),
    'hood': ((128, 112, -10), (128, 70, 0), 'body'),
    'arm_l': ((56, 118, -6), (22, 62, 0), 'body'),
    'arm_r': ((200, 118, -6), (234, 62, 0), 'body'),
    'pipe': ((172, 66, -20), (180, 26, -20), 'hood'),
}


def build():
    m = BossModel('cr_roller')
    m.part('drum')
    m.side_lathe(184, [(38, 0), (39, 50), (43, 60), (60, 64), (196, 64), (213, 60), (217, 50), (218, 0)], lambda i, j: (IRON_DK if j % 4 == 0 else IRON) if i in (2, 3, 4) else IRON_LT, 18)
    for j in range(5):  # rust, and a flattened daisy, so its turning shows
        a = TURN * j / 5 + 0.3
        x = (84, 160, 120, 186, 70)[j]
        p = (x, 184 + math.cos(a) * 63, math.sin(a) * 63)
        if j % 2:
            m.ball(p, (13, 9 + 3 * abs(math.sin(a)), 9), RUST, 7, 4)
        else:
            q = Vector((0, math.cos(a), math.sin(a)))
            t = Vector((0, -math.sin(a), math.cos(a)))
            for k in range(6):
                b = TURN * k / 6
                c = Vector(p) + (Vector((1, 0, 0)) * math.cos(b) + t * math.sin(b)) * 9 + q
                m.ball(tuple(c), (5.4, 5.4, 5.4), '#fffaf0', 4, 3)
            m.ball(tuple(Vector(p) + q * 3), (5, 5, 5), PATCH, 5, 3)
    m.part('body')
    for s in (-1, 1):  # the yoke from its axle
        X = lambda d: 128 + s * d
        m.ball((X(94), 184, 0), (9, 17, 17), GREEN_DK, 8, 5)
        m.tube([(X(97), 184, 0, 8), (X(96), 140, -4, 8), (X(80), 116, -8, 9)], GREEN, 7)
    m.tube([(48, 116, -8, 9), (208, 116, -8, 9)], GREEN_DK, 7)
    m.part('hood')
    # A mudguard bent over the drum: his whole scowling face.
    rows = []
    for x, k in ((52, .82), (58, .95), (76, 1), (180, 1), (198, .95), (204, .82)):
        ring = []
        for a, r in ((-64, 92), (-30, 95), (0, 96), (34, 95), (66, 93), (84, 90), (84, 74), (50, 72), (0, 70), (-64, 72)):
            t = math.radians(a)
            ring.append((x, 158 - math.cos(t) * r * k * 0.98, math.sin(t) * r * k * 0.82))
        rows.append(ring)
    m.rings(rows, lambda i, j: GREEN if j in (0, 1, 2, 3, 4) else GREEN_DK)

    class Guard:
        def front(self, x, y, out=0.0):
            c = max(-1.0, min(1.0, (158 - y) / (94 * 0.98)))
            return (x, y, math.sin(math.acos(c)) * 94 * 0.82 + out)
    on = Guard()
    cross_eyes(m, on, 104, 28, 19, tilt=20)
    for x in range(5):  # a grille of iron teeth along its lip
        m.box(on.front(84 + x * 22, 140, 2), (17, 20, 7), TOOTH if x % 2 else IRON_LT, 0)
    m.tube([(*on.front(x, 128, 1), 3) for x in (70, 100, 128, 156, 186)], INK, 5)
    for x in (62, 194):
        for y in (92, 122):
            m.ball(on.front(x, y, 0), (4.5, 4.5, 3), GOLD, 6, 3)
    m.box(on.front(128, 80, -2), (44, 13, 7), CLUB_LT, 2, (0, 0, 0))
    m.box(on.front(128, 80, 1), (44, 4, 5), CLUB, 0)
    m.part('pipe')
    m.tube([(172, 74, -18, 8), (174, 46, -20, 8)], IRON_DK, 8)
    m.tube([(174, 48, -20, 10.5), (175, 34, -20, 12)], IRON_LT, 8)
    m.ball((175, 33, -20), (9, 3, 9), INK, 8, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        X = lambda d: 128 + s * d
        m.part(n)
        m.tube([(X(74), 116, -8, 9), (X(94), 94, 0, 9), (X(100), 66, 12, 8.5)], GREEN, 7)
        m.tube([(X(100), 72, 12, 9), (X(101), 54, 16, 9.5)], WILLOW, 7)
        m.ball((X(102), 46, 18), (16, 15, 15), PAD, 9, 5)
        for k in range(3):
            m.tube([(X(94), 40 + k * 7, 29, 4.4), (X(108), 39 + k * 7, 30, 4.4)], PAD_DK, 5)
    return m


def clips():
    def roll(clip, p):
        out = dict(pipe=(sw(p, 5), sw(p, 7, .2), 0, 0, 0, abs(sw(2 * p, .8))), hood=(sw(2 * p, 2.4), 0, 0, 0, 0, abs(sw(2 * p, .9))))
        if clip in ('walk', 'run'):
            out['drum'] = (360 * p, 0, 0)
        elif clip == 'idle':
            out['drum'] = (sw(p, 16), 0, 0)
        return out
    c = walkers({'pipe': (0, 0, 0, 0)}, lean=4, rise=1.2, swing=16, arms=4, roll=3, head=False, extra=roll, strike=once(18, [
        (0, {}),
        (7, dict(body=(-26, 0, 0, 0, 4, 1), drum=(60, 0, 0), hood=(-10, 0, 0), arm_l=(-20, 30, 0), arm_r=(-20, -30, 0), pipe=(-10, 0, 0, 0, 0, 3))),
        (10, dict(body=(20, 0, 0, 0, -6, 0), drum=(-60, 0, 0), hood=(16, 0, 0), arm_l=(70, 0, 0), arm_r=(70, 0, 0))),
        (18, {}),
    ]))
    for name in ('walk', 'run'):  # one whole slow turn, linear between keys
        n, keys = c[name]
        long = 24 if name == 'walk' else 16
        c[name] = (long, {round(f * long / n): pose for f, pose in keys.items()})
        c[name][1][long] = {**c[name][1][long], 'drum': ((360, 0, 0), (0, 0, 0))}
    return without(c, 'leg_l', 'leg_r')


if __name__ == '__main__':
    done(build, BONES, clips())
