"""Jet Set Sid, the carrier: a jet-ski who has thrown his rider and kept the bag. Run: blender -b --python sb_jet.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

LIME, LIME_DK, SHELL, SHELL_DK, SEAT_ = '#a6e22e~wet', '#69a51c~wet', '#fdfbf2~wet', '#c9cfdc~wet', '#2b3357~leather'
BONES = {
    'body': ((128, 210, 0), (128, 160, 0), None),
    'top': ((128, 132, 8), (128, 84, -6), 'body'),
    'tail': ((128, 194, -76), (128, 170, -116), 'body'),
    'loot': ((128, 122, -46), (128, 70, -46), 'body'),
    'arm_l': ((104, 92, 2), (52, 80, 8), 'top'),
    'arm_r': ((152, 92, 2), (204, 80, 8), 'top'),
}


def hull(z, w, top, deck, keel):
    """One section of the hull at depth z: a flat deck, a chine and a vee keel."""
    return [(128 - w * .7, top, z), (128 + w * .7, top, z), (128 + w, deck, z), (128 + w * .72, (deck + keel) / 2 + 6, z), (128, keel, z), (128 - w * .72, (deck + keel) / 2 + 6, z), (128 - w, deck, z)]


def build():
    m = BossModel('sb_jet')
    m.part('body')
    sec = [hull(-84, 40, 166, 186, 214), hull(-60, 50, 162, 188, 224), hull(-10, 58, 150, 186, 230), hull(34, 60, 134, 178, 226), hull(66, 48, 128, 168, 206), hull(84, 28, 132, 158, 182)]
    m.rings(sec, lambda i, j: SHELL if j in (0,) else (LIME if j in (1, 6) else (SHELL_DK if j in (2, 5) else LIME_DK)))
    # The bonnet his face is on, and the rubber round his gunwale.
    m.ball((128, 148, 52), (52, 34, 40), SHELL, 13, 7)
    m.tube([(128 + s * w, y, z, 5) for s, w, y, z in ((-1, 44, 184, -78), (-1, 58, 186, -20), (-1, 62, 178, 34), (-1, 48, 168, 68), (-1, 18, 160, 88), (1, 18, 160, 88), (1, 48, 168, 68), (1, 62, 178, 34), (1, 58, 186, -20), (1, 44, 184, -78))], INK + '~rubber', 5)
    eyes(m, 128, 136, 82, 24, 21, tilt=26)
    mouth(m, 128, 174, 84, 36, 17, 6, False)
    for s in (-1, 1):
        m.strip((128 + s * 40, 176, 74), (128 + s * 56, 160, 60), 7, VEST, 6)
    m.tube([(128, 152, -4, 22), (128, 150, -36, 24), (128, 152, -70, 21)], SEAT_, 8, 0.6)
    m.part('top')
    # The steering post, bars out to the sides with fists on their grips, the lamp between.
    m.tube([(128, 128, 18, 15), (128, 104, 2, 12), (128, 92, 0, 13)], LIME_DK, 8)
    m.tube([(94, 90, 4, 6), (128, 94, 0, 6.5), (162, 90, 4, 6)], STEEL_DK, 6)
    lamp(m, 128, 82, 0, 1.3)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        m.tube([(128 + s * 30, 90, 4, 6), (128 + s * 50, 86, 8, 6)], STEEL_DK, 6)
        m.tube([(128 + s * 50, 86, 8, 8), (128 + s * 76, 82, 12, 8)], VEST + '~rubber', 7)
        m.ball((128 + s * 62, 85, 12), (14, 14, 14), DECK, 8, 5)
    m.part('loot')  # somebody's bag, strapped on
    m.ball((128, 112, -46), (30, 28, 26), '#c98d4e~leather', 9, 6)
    m.tube([(128, 90, -46, 13), (128, 80, -46, 16)], '#a86f38~leather', 7)
    for x, y in ((118, 74), (134, 70), (142, 78)):
        m.tube([(x - 2, y, -42, 10), (x + 2, y, -42, 10)], GOLD, 8)
    m.part('tail')  # the jet
    m.tube([(128, 192, -82, 12), (128, 190, -92, 13)], INK, 8)
    m.tube(spline([(128, 190, -92, 9), (128, 176, -106, 14), (128, 150, -118, 17), (128, 122, -122, 12)], 3), WATER, 8)
    for x, y, z, r in ((110, 124, -118, 10), (146, 118, -120, 12), (128, 104, -122, 10), (104, 150, -116, 8), (152, 150, -114, 8)):
        m.ball((x, y, z), r, WHITE + '~wet', 6, 4)
    return m


def buzz(p, busy):
    k = (0.6, 1.4, 1)[busy]
    return dict(body=(-6 * k + bend(2 * p, 5 * k), 0, bend(p, 8 * k), 0, 0, 1.4 * k * abs(bend(2 * p, 1))), tail=(bend(3 * p, 14), 0, bend(2 * p, 14)), loot=(bend(2 * p, 8), bend(p, 9), 0), arm_l=(0, 0, 0), arm_r=(0, 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', lean=-2, up=5, tail=8, own=buzz, throw=(
        dict(body=(-26, 0, 0, 0, 5, 3), top=(-8, 0, 0)),
        dict(body=(16, 0, 0, 0, -8, -1), top=(12, 0, 0), loot=(20, 0, 0, 0, 0, 3)))))
