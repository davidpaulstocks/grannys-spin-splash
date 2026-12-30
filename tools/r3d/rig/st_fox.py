"""Sly Cub: a fox in the team scarf, up on its hind legs, with a great brush of a tail and a pie it has pinched. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

FUR, FUR_DK, BIB, SOCK = '#ee8440~fur', '#c4602a~fur', '#fdf3e2~fur', '#46324a~fur'
BONES = {
    'body': ((128, 200, 0), (128, 140, 0), None),
    'head': ((128, 138, 6), (128, 70, 20), 'body'),
    'ear_l': ((98, 62, 6), (80, 14, 6), 'head'),
    'ear_r': ((158, 62, 6), (176, 14, 6), 'head'),
    'arm_l': ((96, 156, 6), (70, 196, 22), 'body'),
    'arm_r': ((160, 156, 6), (186, 196, 22), 'body'),
    'leg_l': ((112, 204, 0), (106, 244, 14), 'body'),
    'leg_r': ((144, 204, 0), (150, 244, 14), 'body'),
    'tail': ((134, 196, -24), (218, 120, -40), 'body'),
}


def build():
    m = BossModel('st_fox')
    m.part('body')
    m.egg((128, 176, 0), (36, 42, 30), FUR, 12, 7)
    m.ball((128, 184, 14), (24, 32, 20), BIB, 10, 5)
    neck(m, 142, 28, 8)
    m.part('head')
    on = m.egg((128, 96, 14), (52, 40, 38), FUR, 12, 7)
    for s in (-1, 1):  # white cheeks, combed out to points
        m.ball((128 + s * 28, 110, 30), (24, 18, 22), BIB, 9, 5)
        m.tube([(128 + s * 40, 110, 18, 12), (128 + s * 58, 116, 10, 7), (128 + s * 70, 126, 6, 2)], BIB, 6, 0.7)
    m.tube([(128, 106, 40, 18), (128, 110, 62, 13), (128, 110, 74, 7)], FUR, 9, 0.85)
    m.tube([(128, 117, 44, 14), (128, 119, 62, 9.5), (128, 118, 70, 5)], BIB, 8, 0.7)
    m.ball((128, 104, 79), (8.5, 7, 6), INK, 7, 4)
    m.tube([(108, 122, 52, 2), (118, 128, 60, 2.4), (130, 128, 63, 2.6), (143, 124, 58, 2.6), (152, 115, 50, 2)], MOUTH, 5)
    for s in (-1, 1):  # two little fangs
        spike(m, (128 + s * 12, 123, 60), (128 + s * 12, 134, 62), 3.6, TOOTH)
    cross_eyes(m, on, 86, 23, 11.5, lid=FUR_DK, brow='#5a2c22')
    for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
        m.part(n)
        m.tube([(128 + s * 30, 68, 6, 20), (128 + s * 40, 40, 6, 13), (128 + s * 48, 12, 4, 3)], lambda i, j: SOCK if i >= 1 else FUR, 7, 0.55)
        spike(m, (128 + s * 31, 64, 13), (128 + s * 44, 22, 12), 11, '#ffb9a4', 5)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 32, 158, 8, 10), (128 + s * 48, 176, 16, 9.5), (128 + s * 56, 194, 22, 9)], lambda i, j: SOCK if i else FUR, 6)
        m.ball((128 + s * 58, 201, 24), (11.5, 11, 11), SOCK, 7, 5)
        if s > 0:  # the match-day pie
            m.lathe(192, [(178, 0), (180, 15), (186, 21), (190, 20)], "#f0b45a", 9, 36)
            m.lathe(192, [(190, 20), (204, 14), (205, 0)], "#c98238", 9, 36)
            m.ball((192, 178, 36), (4, 3, 4), '#a85a28', 5, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        leg(m, s, 128 + s * 16, 128 + s * 21, 204, 247, FUR_DK, 11, BOOT, 1.0)
    m.part('tail')
    brush = spline([(130, 196, -22, 9), (164, 204, -38, 17), (202, 178, -46, 24), (212, 134, -46, 21), (200, 100, -42, 3)], 8)
    m.tube(brush, lambda i, j: BIB if i >= 6 else (FUR_DK if j in (0, 1) else FUR), 8)
    return m


def clips():
    kin = {'tail': (6, 12, 10, .15), 'ear_l': (5, 5, 0, .3), 'ear_r': (5, -5, 0, .35)}

    def sneak(clip, p):  # shoulders low, the pie held up out of reach
        return dict(arm_r=(-26, -34, 0), head=(4, 0, 0)) if clip in ('walk', 'run') else dict(arm_r=(-14, -20, 0))
    return walkers(kin, lean=9, stride=42, rise=4, swing=26, arms=8, roll=5, extra=sneak)


if __name__ == '__main__':
    done(build, BONES, clips())
