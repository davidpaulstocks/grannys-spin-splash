"""Sunburn, a flyer: a beach towel whose printed sun has gone off the whole idea of holidays. It ripples along like a ray. Run: blender -b --python be_towel.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

BLUE_, BLUE_DK, FRINGE = '#2c8fe0', '#1c62ad', '#fff3dc'
BONES = {
    'body': ((128, 128, 0), (128, 80, 0), None),
    'top': ((128, 72, 0), (128, 24, 6), 'body'),
    'tail': ((128, 184, 0), (128, 222, 6), 'body'),
    'hem': ((128, 214, 4), (128, 250, 0), 'tail'),
    'arm_l': ((66, 128, 0), (20, 128, 8), 'body'),
    'arm_r': ((190, 128, 0), (236, 128, 8), 'body'),
}


def sheet(m, xs, ys, wave, colour, thick=7.0):
    """A piece of the towel over the grid xs by ys, `wave(x, y)` its depth."""
    n = len(xs)
    rows = [[(x, y, wave(x, y)) for x in xs] + [(x, y, wave(x, y) - thick) for x in reversed(xs)] for y in ys]
    m.rings(rows, lambda i, j: colour(i) if j < n - 1 else BLUE_DK)


def build():
    m = BossModel('be_towel')
    flat = lambda x, y: 5 * math.sin((x - 128) / 26)
    band = lambda *c: (lambda i: c[min(i, len(c) - 1)])
    m.part('body')
    sheet(m, [66, 90, 114, 142, 166, 190], [66, 128, 190], flat, band(BLUE_, BLUE_))
    # The printed sun, stood out of the cloth: rays round a cross face.
    for j in range(12):
        a = TAU * j / 12
        r0, r1 = 46, 66 if j % 2 else 58
        side = 0.19
        m.raw([(128 + math.sin(a - side) * r0, 126 - math.cos(a - side) * r0, 9), (128 + math.sin(a + side) * r0, 126 - math.cos(a + side) * r0, 9), (128 + math.sin(a) * r1, 126 - math.cos(a) * r1, 8),
               (128 + math.sin(a) * r0 * 0.8, 126 - math.cos(a) * r0 * 0.8, 0)], [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], CORAL if j % 2 else SUN)
    on = m.egg((128, 126, 4), (48, 48, 22), '#ffc22e', 15, 7)
    eyes(m, 128, 114, 26, 19, 15, tilt=26)
    grin(m, on, 128, 142, 26, 15, 5, 1.4, 0.1)
    for s in (-1, 1):
        m.ball(on.front(128 + s * 34, 134, 0), (7, 5, 3), '#ff8f5a', 6, 3)
    m.part('top')
    sheet(m, [62, 90, 114, 142, 166, 194], [18, 30, 42, 60, 84], lambda x, y: flat(x, y) + 4, band(CORAL, FRINGE, BLUE_))
    for s in (-1, 1):  # its top corners knotted like ears
        m.ball((128 + s * 66, 26, 6), (12, 11, 11), CORAL, 7, 4)
        m.tube([(128 + s * 68, 22, 6, 6), (128 + s * 82, 6, 8, 9), (128 + s * 88, 0, 6, 3)], FRINGE, 6, 0.5)
    m.part('tail')
    sheet(m, [64, 90, 114, 142, 166, 192], [172, 196, 206, 216], lambda x, y: flat(x, y) + 2, band(BLUE_, FRINGE, CORAL))
    m.part('hem')
    sheet(m, [64, 90, 114, 142, 166, 192], [214, 226, 236], lambda x, y: flat(x, y), band(BLUE_, FRINGE))
    for k in range(9):
        x = 66 + k * 15.4
        m.tube([(x, 234, flat(x, 0) - 3, 5), (x + (k % 3 - 1) * 3, 252, flat(x, 0) - 3, 2.6)], FRINGE, 4)
    for s, n in ((-1, 'l'), (1, 'r')):  # the long sides fly like a ray's wings
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        # Rows from the neck to the hem; the outer edge sweeps out to a point halfway down, trimmed in the crew's stripes.
        edge = [(48, 70), (76, 88), (104, 104), (128, 112), (152, 104), (180, 90), (208, 70)]
        rows = []
        for y, w in edge:
            ks = [X(56), X((56 + w) / 2), X(w - 8), X(w)]
            zs = [3.0, 5.5, 5, 4]
            rows.append([(a, y, z) for a, z in zip(ks, zs)] + [(a, y, z - 7) for a, z in reversed(list(zip(ks, zs)))])
        m.rings(rows, lambda i, j: (BLUE_, BLUE_, CORAL if i % 2 else FRINGE, CORAL if i % 2 else FRINGE)[j] if j < 4 else BLUE_DK)
    return m


def ripple(p, busy):
    k = (1, 1.5, 1.8)[busy]
    return dict(top=(bend(p, 16 * k, .1), 0, bend(p, 5)), tail=(bend(p, 18 * k, -.25), 0, 0), hem=(bend(p, 22 * k, -.45), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=8, tail=0, own=lambda p, b: lay(ripple(p, b), dict(arm_l=(0, 0, 10 + bend(2 * p, 30)), arm_r=(0, 0, -10 - bend(2 * p, 30)))), throw=(
        dict(body=(-26, 0, 0, 0, 3, 2), top=(-30, 0, 0), tail=(30, 0, 0), arm_l=(0, 0, -30), arm_r=(0, 0, 30)),
        dict(body=(26, 0, 0, 0, -7, 0), top=(40, 0, 0), tail=(-40, 0, 0), hem=(-30, 0, 0), arm_l=(0, 0, 50), arm_r=(0, 0, -50)))))
