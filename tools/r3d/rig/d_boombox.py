"""Boomer: a boom box on tree-trunk legs, two woofers for eyes that thump, a tape deck for a mouth and an aerial on end. 10 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disco_kit import *  # noqa: E402,F403

CASE, CASE_DK = '#f0592a', '#b0351f'
BONES = {
    'body': ((128, 190, 0), (128, 120, 0), None),
    'cone_l': ((82, 118, 24), (82, 100, 24), 'body'),
    'cone_r': ((174, 118, 24), (174, 100, 24), 'body'),
    'deck': ((128, 166, 24), (128, 186, 30), 'body'),
    'aerial': ((190, 66, -8), (214, 14, -8), 'body'),
    'arm_l': ((44, 124, 0), (22, 190, 14), 'body'),
    'arm_r': ((212, 124, 0), (234, 190, 14), 'body'),
    'leg_l': ((92, 196, 0), (90, 240, 6), 'body'),
    'leg_r': ((164, 196, 0), (166, 240, 6), 'body'),
}


def build():
    m = RigModel('d_boombox')
    m.part('body')
    m.box((128, 134, 0), (172, 126, 58), CASE, 7)
    m.box((128, 80, 27), (150, 12, 6), CASE_DK, 0)
    for k, c in enumerate((PINK, AMBER, LIME, CYAN, VIOLET, PINK)):
        m.box((88 + k * 16, 69, 8), (11, 10, 18), c, 0)
    # The carrying handle, chrome.
    m.tube([(60, 74, 0, 6), (66, 50, 0, 6), (128, 44, 0, 6), (190, 50, 0, 6), (196, 74, 0, 6)], CHROME, 6)
    for s in (-1, 1):
        x = 128 + s * 46
        m.ball((x, 118, 27), (36, 36, 8), CHROME, 16, 4)
        m.ball((x, 118, 31), (30, 30, 7), DARK, 14, 4)
        m.box((x + s * 2, 84, 40), (66, 16, 12), INK, 0, (0, 0, -s * 18))
    m.box((128, 173, 28), (92, 32, 5), DARK, 0)
    bowtie(m, 128, 202, 28, 1.0)
    for s, n in ((-1, 'cone_l'), (1, 'cone_r')):
        m.part(n)
        x = 128 + s * 46
        m.ball((x, 118, 34), (22, 22, 8), WHITE, 12, 4)
        m.ball((x - s * 4, 121, 40), (10, 11, 5), INK, 8, 4)
        m.ball((x - s * 7, 116, 44), (3, 3, 2), WHITE, 5, 3)
    m.part('deck')
    # The tape door, all teeth; it drops like a jaw.
    for k in range(8):
        m.box((90 + k * 10.9, 173, 33), (9, 24, 5), CREAM, 0)
    m.box((128, 187, 33), (94, 6, 8), CHROME_DK, 0)
    m.part('aerial')
    m.tube([(190, 70, -8, 4), (204, 38, -8, 3), (212, 20, -8, 2.4)], CHROME, 5)
    m.ball((213, 14, -8), (8, 8, 8), PINK, 7, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 84, 126, 0, 15), (128 + s * 102, 154, 6, 14), (128 + s * 106, 182, 12, 14)], CASE_DK, 7)
        m.ball((128 + s * 106, 200, 16), (20, 19, 19), CHROME_DK, 9, 5)
        for k in (-1, 0, 1):
            m.ball((128 + s * 106 + k * 11, 208, 31), (6.4, 7, 6), CHROME, 6, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 36
        m.tube([(x, 194, 0, 16), (x, 222, 2, 15)], CASE_DK, 7)
        m.ball((x, 233, 8), (20, 11, 25), VIOLET, 8, 4)
        m.box((x, 243, 8), (40, 7, 48), CREAM, 0)
    return m


def extra(kind, v):
    if kind in ('hit', 'defeat', 'attack'):
        k = abs(v)
        return dict(deck=(0, 0, 0, 0, 0, -4 * k), cone_l=(0, 0, 0, 0, -4 * k, 0), cone_r=(0, 0, 0, 0, -4 * k, 0), aerial=(0, 60 * v, 0))
    # The woofers thump on the beat.
    n = 2 if kind == 'idle' else 1
    t = max(0.0, sw(v * n)) ** 3 if kind != 'dizzy' else abs(sw(v))
    return dict(cone_l=(0, 0, 0, 0, -3.2 * t, 0), cone_r=(0, 0, 0, 0, -3.2 * t, 0), deck=(0, 0, 0, 0, 0, -1.6 * t), aerial=(0, sw(v, 16, .2), 0))


if __name__ == '__main__':
    finish_rig(build, BONES, disco_clips(BONES, 'walk', extra, up=1.8, beat=.7))
