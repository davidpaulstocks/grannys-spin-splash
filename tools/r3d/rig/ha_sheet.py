"""Boo Boots, the fodder: a bedsheet with a spook in it, or somebody small in red wellies; nobody has ever looked. Run: blender -b --python ha_sheet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

SHEET, SHADE, FOLD, STAR = '#f2f7ff', '#c4d4f2', '#dce7fb', '#8fb2f0'
BONES = {
    'body': ((128, 170, 0), (128, 70, 0), None),
    'tail': ((128, 170, 0), (128, 226, 0), 'body'),
    'arm_l': ((74, 118, 6), (26, 92, 20), 'body'),
    'arm_r': ((182, 118, 6), (230, 92, 20), 'body'),
    'leg_l': ((106, 200, 0), (104, 232, 6), 'body'),
    'leg_r': ((150, 200, 0), (152, 232, 6), 'body'),
}


def drape(m, rows, n, colour, wave, lobes):
    """A cloth hung over a ball: rings of (y, radius, how deep its folds are)."""
    out = [[(128, rows[0][0] - 3, 0)]]
    for y, r, w in rows:
        out.append([(128 + math.sin(TAU * j / n) * r * (1 + w * math.cos(TAU * j * lobes / n)), y + wave * w * math.cos(TAU * j * lobes / n), math.cos(TAU * j / n) * r * 0.86 * (1 + w * math.cos(TAU * j * lobes / n))) for j in range(n)])
    out.append([(128, rows[-1][0] - 16, 0)])
    m.rings(out, colour)


def build():
    m = BossModel('ha_sheet')
    m.part('body')
    m.tube([(128, 26, 0, 6), (134, 10, 2, 7), (146, 2, 4, 3)], SHEET, 6)  # the pinch at the top
    drape(m, [(22, 14, 0), (30, 34, 0), (46, 52, 0), (74, 63, 0), (110, 66, 0.02), (142, 69, 0.05), (166, 72, 0.08)], 24, lambda i, j: SHADE if i > 5 and j % 3 == 1 else (FOLD if i > 4 and j % 3 == 2 else SHEET), 0, 8)
    on = m.egg((128, 84, 0), (62, 60, 55), SHEET, 6, 4)
    # Two holes cut for its eyes, and what looks out of them.
    for s in (-1, 1):
        x = 128 + s * 25
        m.ball((x, 80, 47), (21, 23, 9), '#4b4a86', 11, 4)
        m.ball((x - s * 3, 82, 54), (15, 16.5, 6), '#fff7d0', 9, 4)
        m.ball((x - s * 6, 84, 59), (6.6, 8.6, 3), INK, 7, 3)
        m.ball((x - s * 6 - 2, 81, 61.4), 2.1, WHITE, 4, 2)
        m.box((x + s * 1, 58, 53), (46, 12, 12), INK, 0, (0, 0, -s * 23))
    m.ball((128, 119, 56), (17, 14, 6), GUM, 10, 4)  # a round "boo!"
    m.ball((128, 126, 60), (10, 6, 3.4), TONGUE, 7, 3)
    for x, y, r in ((80, 116, 8), (174, 122, 9), (100, 44, 7)):  # printed stars: it is somebody's best sheet
        z = on.front(x, y, 5)[2]
        z = max(z, 34)
        m.plate([(x + math.sin(TAU * j / 10) * (r if j % 2 == 0 else r * .5), y - math.cos(TAU * j / 10) * (r if j % 2 == 0 else r * .5), z) for j in range(10)][::-1], 8, STAR, 0)
    batbow(m, 128, 150, 62, 0.95)
    m.part('tail')
    drape(m, [(150, 66, 0.05), (176, 76, 0.09), (200, 82, 0.12), (222, 88, 0.16)], 24, lambda i, j: SHADE if j % 3 == 1 else (FOLD if j % 3 == 2 else SHEET), 60, 8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # a corner of the sheet held up over a hand
        m.tube(spline([(X(46), 118, 0, 24), (X(72), 108, 10, 19), (X(94), 90, 18, 14), (X(104), 76, 22, 9)], 5), SHEET, 8, 0.8)
        m.tube([(X(70), 118, 6, 11), (X(80), 138, 6, 10), (X(74), 158, 0, 3)], SHADE, 6, 0.5)
        m.part(f'leg_{n}')
        m.tube([(X(23), 196, 0, 9), (X(24), 224, 2, 9)], '#f0c9a8', 6)
        m.tube([(X(24), 214, 2, 12.5), (X(24), 238, 2, 12)], '#ff5a4e~rubber', 8)
        m.ball((X(25), 242, 13), (13.5, 9, 21), '#ff5a4e~rubber', 8, 4)
        m.tube([(X(24), 213, 2, 13.6), (X(24), 216, 2, 13.6)], '#ffc93c~rubber', 8)
    return m


def waft(p, busy):
    k = (1, 1.5, 1.4)[busy]
    return dict(tail=(bend(p, 9 * k, .2), 0, bend(p, 8 * k, .3)), leg_l=(bend(p, 16 * k), 0, 0), leg_r=(bend(p, 16 * k, .5), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, tail=6, own=waft, over_the_top=0.9, throw=(
        dict(body=(-22, 0, 0, 0, 3, 3), arm_l=(0, 36, 0), arm_r=(0, -36, 0), tail=(18, 0, 0), leg_l=(24, 0, 0), leg_r=(24, 0, 0)),
        dict(body=(28, 0, 0, 0, -7, -1), arm_l=(50, -10, 0), arm_r=(50, 10, 0), tail=(-24, 0, 0), leg_l=(-26, 0, 0), leg_r=(-20, 0, 0)))))
