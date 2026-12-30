"""Corner Flag: it has pulled itself out of the grass and hops about on its one spike, its face on the cloth. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

CLOTH, CLOTH_DK, HEM, POLE = '#ffcb45', '#e79a2a', '#ef5f96', '#f5f0e2'
BONES = {
    'body': ((104, 232, 0), (104, 150, 0), None),
    'cloth': ((104, 84, 0), (150, 84, 4), 'body'),
    'mid': ((158, 84, 4), (196, 84, 2), 'cloth'),
    'tip': ((200, 86, 2), (238, 90, 0), 'mid'),
    'arm_l': ((94, 160, 6), (52, 178, 20), 'body'),
    'arm_r': ((114, 160, 6), (156, 178, 20), 'body'),
    'clod': ((104, 222, 0), (104, 250, 0), 'body'),
}


def sheet(m, xs, top, low, wave, colour, thick=9.0):
    """A length of thick cloth between `xs`, waving toward and from the eye."""
    rows = []
    for i, x in enumerate(xs):
        t, b, z = top(x), low(x), wave(x)
        e = 2.4
        rows.append([(x, t, z), (x, t + e, z + thick / 2), (x, (t + b) / 2, z + thick / 2 + 1.5), (x, b - e, z + thick / 2),
                     (x, b, z), (x, b - e, z - thick / 2), (x, (t + b) / 2, z - thick / 2 - 1.5), (x, t + e, z - thick / 2)])
    m.rings(rows, colour)


def build():
    m = BossModel('st_flag')
    top = lambda x: 22 + (x - 104) * 0.13
    low = lambda x: 146 - (x - 104) * 0.36
    wave = lambda x: 11 * math.sin((x - 104) / 134 * math.pi * 1.6)
    hem = lambda i, j: HEM if j in (0, 3, 4, 7) else (CLOTH_DK if j in (5, 6) else CLOTH)
    m.part('body')
    m.tube([(104, 16, 0, 6.4), (104, 90, 0, 6.8), (104, 222, 0, 7.4)], POLE, 8)
    for y in (166, 188, 210):
        m.lathe(104, [(y - 6, 8.4), (y + 6, 8.4)], SKY, 9)
    m.ball((104, 11, 0), (11, 11, 11), GOLD, 9, 6)
    m.part('cloth')
    sheet(m, [103, 118, 134, 150, 162], top, low, wave, hem)
    on = Pane(wave)
    for x in (120, 150):
        m.ball(on.front(x, 70, 2), (12, 13.5, 6), WHITE, 9, 5)
        m.ball(on.front(x - 1, 73, 8), (5.4, 6.6, 3), INK, 6, 3)
    for s, x in ((-1, 118), (1, 152)):
        m.box(on.front(x, 54, 8), (32, 10, 9), INK, 1.5, (0, 0, -s * 22))
    pts = [(112, 96, 98), (118, 97, 112), (128, 99, 118), (138, 99, 116), (148, 97, 107), (155, 93, 96)]
    m.decal(on, pts, MOUTH, 2, 2)
    m.tube([(*on.front(x, t, 2.6), 2.2) for x, t, _ in pts], INK, 4)
    for x in (120, 129, 138, 146):
        m.box(on.front(x, 101.5, 3.4), (7.4, 7, 3), TOOTH, 0)
    m.part('mid')
    sheet(m, [160, 176, 190, 202], top, low, wave, hem)
    m.part('tip')
    sheet(m, [200, 214, 228, 240], top, low, wave, hem)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(104 + s * 6, 160, 5, 6), (104 + s * 28, 172, 14, 6), (104 + s * 46, 176, 20, 6)], SKY, 6)
        m.ball((104 + s * 53, 176, 22), (12, 11.5, 11), CREAM, 8, 5)
    m.part('clod')  # the lump of turf that came up with it
    m.ball((104, 234, 0), (30, 15, 26), '#7a4f36', 10, 5)
    m.ball((104, 226, 0), (32, 9, 28), '#6cc068~fur', 11, 4)
    for i in range(9):
        a = TURN * i / 9
        x, z = 104 + math.sin(a) * 24, math.cos(a) * 20
        m.tube([(x, 224, z, 4.5), (x + math.sin(a) * 5, 208 + (i % 3) * 4, z + math.cos(a) * 5, 0.8)], '#86d678~fur', 4)
    return m


class Pane:
    """The cloth read as a face is."""

    def __init__(self, wave):
        self.wave = wave

    def front(self, x, y, out=0.0):
        return (x, y, self.wave(x) + 5.5 + out)


def clips():
    kin = {'cloth': (0, 2, 9, .1), 'mid': (0, 3, 16, -.08), 'tip': (0, 4, 22, -.24)}

    def one_leg(clip, p):
        if clip not in ('walk', 'run'):
            return {}
        s = sw(p)
        return dict(body=(max(0.0, s) * 6, 10 * sw(p, 1, .2), 0), clod=(-12 * s, 0, 0))
    c = walkers(kin, hop=True, lean=7, rise=5.5, arms=10, roll=7, head=False, extra=one_leg, strike=once(18, [
        (0, {}),
        (6, dict(body=(-26, -16, 0, 0, 0, -2), cloth=(0, 0, -20), mid=(0, 0, -20), tip=(0, 0, -30), arm_l=(0, 60, 0), arm_r=(0, -60, 0))),
        (9, dict(body=(46, 12, 0, 0, 0, 1), cloth=(0, 0, 14), mid=(0, 0, 26), tip=(0, 0, 40), arm_l=(30, 100, 0), arm_r=(30, -100, 0))),
        (18, {}),
    ]))
    # No legs to key.
    for _, keys in c.values():
        for pose in keys.values():
            pose.pop('leg_l', None)
            pose.pop('leg_r', None)
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
