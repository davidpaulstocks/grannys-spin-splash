"""Slice, the gang's bouncer: a wedge of watermelon that bites back, pips for teeth. Run: blender -b --python de_melon.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

FLESH, FLESH_D, FLESH_L = '#ff5a86~wet', '#d63666~wet', '#ff8fae~wet'
WHITEISH, RIND, RIND_D, PIP = '#dcf5c8', '#2f9e5a', '#1c6b48', '#33203a~wet'
#: The wedge, front and back: half its width at a height, and half its depth.
WIDE = lambda y: (y - 26) * 0.62
BONES = {
    'body': ((128, 218, 0), (128, 170, 0), None),
    'top': ((128, 150, -34), (128, 60, -10), 'body'),
    'tongue': ((128, 172, 0), (128, 178, 50), 'body'),
    'tie': ((128, 196, 40), (128, 226, 42), 'body'),
    'arm_l': ((52, 178, 8), (22, 160, 20), 'body'),
    'arm_r': ((204, 178, 8), (234, 160, 20), 'body'),
    'leg_l': ((100, 214, 0), (98, 238, 8), 'body'),
    'leg_r': ((156, 214, 0), (158, 238, 8), 'body'),
}


def slab(m, rows, colours, sag=0.0):
    """Layers of the wedge from the top down: each (y, half width, half depth); the foot of it hangs by `sag` in the middle."""
    out = []
    for y, w, d in rows:
        s = lambda x: y + sag * (1 - (x / max(w, 1)) ** 2) * (y > 185)
        xs = (-1, -0.5, 0, 0.5, 1)
        out.append([(128 + x * w, s(x * w), d) for x in xs] + [(128 + x * w, s(x * w), -d) for x in xs[::-1]])
    a, b = rows[0], rows[-1]
    m.rings([[(128, a[0], 0)]] + out[::1] + [[(128, b[0] + sag, 0)]], lambda i, j: colours(i, j))


def build():
    m = RigModel('de_melon')
    m.part('top')
    slab(m, [(30, 5, 15), (36, 10, 24), (70, 28, 30), (110, 54, 34), (144, 74, 36), (150, 74, 34)], lambda i, j: FLESH_L if i <= 1 else (FLESH_D if j in (4, 9) else FLESH))
    eyes(m, 128, 108, 36, 22, 18, look=(0, 3), tilt=24)
    for x, y in ((128, 62), (112, 78), (146, 82), (76, 138), (180, 138)):
        m.ball((x, y, 32 if y < 70 else 35), (4, 6.4, 3), PIP, 6, 3)
    # Pips along the bite.
    for i in range(7):
        x = 128 + (i - 3) * 20
        m.raw([(x - 8, 146, 36), (x + 8, 146, 36), (x + 8, 146, 26), (x - 8, 146, 26), (x, 168, 33)], [(0, 1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], '#fff6dc')
    m.part('body')
    slab(m, [(160, 80, 34), (166, 84, 37), (188, 96, 37), (190, 97, 37.5), (200, 101, 38), (202, 102, 39), (212, 102, 39), (214, 98, 32)],
         lambda i, j: (DARK, FLESH_D, FLESH, WHITEISH, WHITEISH, RIND, RIND if j % 2 else RIND_D, RIND_D, RIND_D)[min(i, 8)], 14)
    for i in range(6):
        x = 128 + (i - 2.5) * 22
        m.raw([(x - 8, 166, 36), (x + 8, 166, 36), (x + 8, 166, 27), (x - 8, 166, 27), (x, 149, 33)], [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], '#fff6dc')
    for x in (66, 190):
        m.ball((x, 182, 37), (4, 6, 3), PIP, 6, 3)
    m.part('tongue')
    m.tube([(128, 164, -6, 20), (128, 164, 20, 22), (128, 170, 42, 19), (128, 182, 52, 7)], '#8a1f4a~wet', 9, 0.32)
    m.part('tie')
    bib(m, 128, 192, 36, 44, 38, 0.06)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        limb(m, [(128 + s * 92, 182, 6, 6), (128 + s * 108, 176, 14, 5.4), (128 + s * 112, 160, 20, 5.4)], RIND_D)
        fist(m, 128 + s * 113, 152, 22, 13, RIND)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        limb(m, [(128 + s * 28, 214, 0, 7), (128 + s * 30, 234, 2, 6)], RIND_D)
        foot(m, 128 + s * 30, 246, 0, s, RIND, 1.1, 3)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=30, up=7, lean=4, tail=0, own=lambda p, b: dict(tongue=(-6 + bend(2 * p, 10), 0, bend(p, 8)))))
