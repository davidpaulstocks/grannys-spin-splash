"""Snapper, the stapler that bites: a red desk stapler with a jaw full of staples, hopping on its base. Run: blender -b --python of_stapler.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

RED_LT, RED_DK, GUM = '#e8505a', '#b22c3a', '#5c2430'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    # The upper jaw turns about the hinge at the back.
    'top': ((128, 156, -62), (128, 130, 40), 'body'),
    'tail': ((128, 170, -66), (128, 150, -90), 'body'),
    'leg_l': ((98, 206, 10), (94, 238, 22), 'body'),
    'leg_r': ((158, 206, 10), (162, 238, 22), 'body'),
}


def build():
    m = RigModel('of_stapler')
    m.part('body')
    # The base: a long red foot turned up at the front, rubber under it, and the steel anvil.
    m.box((128, 204, 6), (84, 16, 156), RED_DK, 5)
    m.box((128, 192, 6), (76, 12, 150), RED_LT, 4)
    m.box((128, 185, 58), (50, 5, 34), METAL_LT, 1.5)
    for k in (-1, 1):
        m.tube([(128 + k * 12, 182, 52, 2), (128 + k * 12, 180, 66, 2)], METAL_DK, 4)
    # The hinge.
    m.box((128, 170, -58), (66, 44, 30), RED_DK, 6)
    m.side_lathe(160, [(88, 0), (89, 11), (167, 11), (168, 0)], METAL, 9, -60)
    # Lower teeth and a tongue of a sticky note.
    fangs(m, 128, 186, 76, 74, 7, -15, 3)
    m.box((128, 184, 30), (30, 4, 62), '#ffd95a', 0, (-6, 0, 0))
    m.part('top')
    # The magazine: steel under a rounded red cover.
    m.box((128, 146, 8), (60, 16, 140), METAL, 2)
    m.box((128, 153, 8), (44, 5, 134), GUM, 0)
    side = [(156, -70), (128, -78), (106, -58), (94, -20), (90, 30), (98, 66), (118, 84), (140, 84)]
    for w, c, b in ((84, RED_LT, 7),):
        n = len(side)
        v = [(128 - w / 2, y, z) for y, z in side] + [(128 + w / 2, y, z) for y, z in side]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
        m.solid(v, f, c, b, 2)
    m.strip((100, 112, 84), (156, 112, 84), 5, WHITE, 1.4)
    fangs(m, 128, 146, 78, 74, 7, 17, 3)
    # Eyes that stand up out of the cover.
    for s in (-1, 1):
        m.ball((128 + s * 24, 88, 46), (21, 21, 18), RED_LT, 9, 5)
        eye(m, 128 + s * 24, 86, 60, 15, s)
    m.part('tail')
    # A strip of staples for a tail.
    m.box((128, 160, -84), (26, 12, 28), METAL_LT, 1.5, (24, 0, 0))
    m.box((128, 150, -106), (20, 10, 22), METAL, 1.5, (34, 0, 0))
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 30, 206, 10, 10), (128 + s * 32, 226, 14, 9)], RUBBER)
        shoe(m, 128 + s * 33, 234, 16, s, '#33374c~rubber', 1.05)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=30, up=6, lean=3, tail=22, throw=(
        dict(body=(-22, 0, 0, 0, 0, -3), top=(-52, 0, 0), leg_l=(-20, 0, 0), leg_r=(-20, 0, 0)),
        dict(body=(30, 0, 0, 0, -3, 5), top=(8, 0, 0), leg_l=(20, 0, 0), leg_r=(20, 0, 0)))))
