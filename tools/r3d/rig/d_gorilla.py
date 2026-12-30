"""King Groove: the Disco's big one. A gorilla bouncer in headphones under a towering afro, a gold chain on his chest, dancing on his knuckles. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

FUR, FUR_DK, FACE, CHEST = '#e8772e~fur', '#b04f1c~fur', '#ffd9a8', '#ffb063'
BONES = {
    'body': ((128, 190, 0), (128, 130, 0), None),
    'head': ((128, 122, 14), (128, 70, 22), 'body'),
    'afro': ((128, 66, 4), (128, 20, 0), 'head'),
    'jaw': ((128, 112, 28), (128, 124, 56), 'head'),
    'chain': ((128, 128, 34), (128, 170, 44), 'body'),
    'arm_l': ((74, 132, 4), (38, 214, 22), 'body'),
    'arm_r': ((182, 132, 4), (218, 214, 22), 'body'),
    'leg_l': ((100, 204, 0), (96, 240, 8), 'body'),
    'leg_r': ((156, 204, 0), (160, 240, 8), 'body'),
}


def build():
    m = RigModel('d_gorilla')
    m.part('body')
    trunk = m.egg((128, 164, 0), (62, 52, 46), FUR, 12, 6)
    m.ball((128, 158, 20), (42, 36, 31), CHEST, 9, 5)
    for s in (-1, 1):
        m.ball((128 + s * 50, 134, 0), (28, 25, 26), FUR_DK, 7, 4)
    m.box((128, 206, 38), (30, 18, 10), GOLD, 1)
    star(m, 128, 206, 47, 9, PINK, 4)
    m.lathe(128, [(196, 53), (212, 50)], DARK, 12, 0, 0.8)
    m.part('chain')
    m.tube([(100, 122, 30, 4), (108, 146, 46, 4), (128, 160, 52, 4), (148, 146, 46, 4), (156, 122, 30, 4)], GOLD, 5)
    m.ball((128, 172, 54), (16, 16, 6), GOLD, 9, 3)
    star(m, 128, 172, 62, 10, WHITE, 4)
    m.part('head')
    m.egg((128, 92, 12), (39, 34, 34), FUR, 10, 6)
    m.ball((128, 88, 30), (30, 21, 20), FACE, 9, 4)
    m.ball((128, 108, 36), (27, 16, 21), FACE, 9, 4)
    for s in (-1, 1):
        m.ball((128 + s * 7, 102, 56), (4, 3, 3), '#7a3414', 5, 3)
        # Headphones.
        m.ball((128 + s * 42, 92, 10), (12, 20, 18), PINK, 7, 4)
        m.ball((128 + s * 50, 92, 10), (7, 13, 12), AMBER, 7, 3)
    m.tube([(128 - 42, 80, 10, 5), (128 - 38, 58, 11, 5.5), (128, 44, 13, 6), (128 + 38, 58, 11, 5.5), (128 + 42, 80, 10, 5)], CHROME, 6)
    cross_eyes(m, (128, 82, 48), 15, 11.5, 24, INK, '#fff3a0')
    m.part('jaw')
    m.ball((128, 118, 36), (24, 9, 20), FACE, 9, 4)
    grin(m, 128, 115, 55, 17, 6, 6)
    m.part('afro')
    # The afro: a cloud of balls in club colours fading up.
    m.ball((128, 34, -2), (50, 34, 40), FUR_DK, 8, 5)
    puffs = [(86, 46, 8, 20), (170, 46, 8, 20), (96, 18, 6, 20), (160, 18, 6, 20), (128, 8, 4, 21), (108, 44, 26, 18), (148, 44, 26, 18), (128, 26, 28, 21)]
    for k, (x, y, z, r) in enumerate(puffs):
        m.ball((x, y, z), (r, r, r), ('#ffc93c~fur', '#ffdd7a~fur', '#ff6ba8~fur')[k % 3], 7, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 56, 134, 2, 22), (128 + s * 80, 166, 8, 20), (128 + s * 88, 200, 16, 23)], FUR, 7)
        m.tube([(128 + s * 86, 192, 14, 25), (128 + s * 88, 204, 17, 25)], PINK, 7)
        m.ball((128 + s * 90, 222, 22), (24, 19, 23), FACE, 7, 4)
        for k in (-1, 0, 1):
            m.ball((128 + s * 90 + k * 14, 230, 38), (8, 8, 8), FACE, 5, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 30
        m.tube([(x, 206, 0, 20), (x, 226, 4, 17)], FUR_DK, 6)
        shoe(m, x, 234, 12, s, AMBER)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        return dict(jaw=(20 * abs(v), 0, 0), afro=(-22 * v, 12 * v, 0), chain=(30 * abs(v), 0, 0))
    return dict(jaw=(4 + sw(v, 5), 0, 0), afro=(sw(v, 5, .8), sw(v, 9, .85), 0), chain=(6 + sw(v, 6, .3), sw(v, 14, .8), 0))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'walk', extra, up=2.2, beat=1.1))
