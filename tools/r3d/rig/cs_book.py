"""Bad Spell, the flyer: a book of magic that flaps by its covers, cross about being read. Run: blender -b --python cs_book.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

BONES = {
    'body': ((128, 190, 0), (128, 120, 0), None),
    'arm_l': ((116, 120, -14), (20, 100, 0), 'body'),
    'arm_r': ((140, 120, -14), (236, 100, 0), 'body'),
    'tail': ((128, 184, 0), (128, 238, 10), 'body'),
}
COVER, COVER_DK, PAGE_, PAGE_DK, RUNE = '#6a3fa8~leather', '#472a7c~leather', '#fff4d8', '#e3cfa2', '#9a86c8'


def build():
    m = BossModel('cs_book')
    m.part('body')
    # The spine and the hump of pages over it, where the face is.
    m.box((128, 124, -20), (34, 150, 16), COVER_DK, 4)
    for y in (66, 100, 148, 182):
        m.box((128, y, -20), (38, 8, 20), BRASS, 2)
    hump = m.egg((128, 122, -6), (46, 70, 38), PAGE_, 12, 8)
    eyes(m, 128, 96, 28, 21, 19, tilt=28)
    m.ball(hump.front(128, 142, -4), (26, 20, 9), GUM, 10, 5)
    fangs(m, 128, 126, hump.front(128, 128, 6)[2], 42, 5, 13, 4)
    fangs(m, 128, 160, hump.front(128, 158, 4)[2], 30, 4, -9, -3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        edge = lambda d, y, z: (X(d), y, z)
        # A cover, its brass corners, and a wedge of pages on it bowed like a real one.
        m.plate([edge(*p) for p in ((8, 46, -16), (112, 32, 4), (112, 194, 4), (8, 204, -16))][::s], 7, COVER, 2)
        rows = []
        for d, z in ((10, -12), (30, 12), (58, 16), (84, 12), (104, 9)):
            t = (d - 10) / 94
            rows.append([(X(d), 54 - 12 * t, z), (X(d), 194 - 9 * t, z), (X(d), 194 - 9 * t, -13 + 20 * t), (X(d), 54 - 12 * t, -13 + 20 * t)])
        m.rings(rows, lambda i, j: PAGE_ if j == 0 else PAGE_DK)
        for k in range(6):
            y = 70 + k * 18
            if k == 2:
                a = [(X(74 + math.sin(TAU * j / 10) * (13 if j % 2 == 0 else 6)), 112 - math.cos(TAU * j / 10) * (13 if j % 2 == 0 else 6), 17) for j in range(10)]
                m.plate(a[::s], 2, '#ff8a2e', 0)
            elif k != 3:
                m.strip((X(52), y, 17.4), (X(98 - (k % 2) * 16), y - 3, 11.4), 4.4, RUNE, 0.9)
        for y in (38, 190):
            m.box((X(104), y, 3), (20, 20, 12), BRASS, 3)
    m.part('tail')  # a crimson bookmark for a tongue of cloth: the crew's mark
    tabard(m, 128, 184, 8, 22, 52, 0.8, 19, band=False)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=36, tail=16, over_the_top=0.8, throw=(
        dict(body=(-22, 0, 0, 0, 3, 3), arm_l=(0, 58, 0), arm_r=(0, -58, 0)),
        dict(body=(30, 0, 0, 0, -6, -2), arm_l=(0, -34, 0), arm_r=(0, 34, 0)))))
