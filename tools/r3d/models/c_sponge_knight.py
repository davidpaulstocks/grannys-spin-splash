"""A yellow sponge knight with a colander helmet and a pan-lid shield."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

SP, SP_DK, HOLE, STEEL_C, SHOE = '#f1d64f', '#d5b52f', '#b8952a', '#c6ccd6~gold', '#d0403f'
m = Creature('sponge_knight').part('body')
m.box((128, 148, 0), (84, 120, 46), SP, 16)
for x, y, r in ((104, 120, 5), (152, 126, 6), (120, 176, 6), (150, 168, 5), (108, 150, 4)):
    m.ball((x, y, 22), (r, r, 3), HOLE, 7, 3)
face = Egg((128, 118, 0), (40, 38, 26))
m.eyes(face, [(112, 112), (146, 112)], 10, look=(1, 1), skin=SP_DK)
m.part('ok_face')
m.tube(spline([(112, 138, 23, 2.4), (130, 146, 24, 2.4), (150, 134, 23, 2.4)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(112, 142, 23, 2.4), (130, 134, 24, 2.4), (150, 144, 23, 2.4)], 4), INK, 4)
m.part('body')
m.lathe(128, [(38, 6), (44, 24), (64, 40), (84, 50), (90, 52)], STEEL_C, 12, 0, 1.0)
for x, y in ((128, 60), (108, 70), (148, 70), (118, 82), (140, 82), (96, 86), (160, 86)):
    m.ball((x, y, 30 if x == 128 else 36), (3.4, 3.4, 3), INK, 5, 3)
m.limb('arm_r', 176, 140, 0)
m.tube(spline([(174, 138, 0, 5), (200, 150, 10, 5)], 4), SP_DK, 6)
m.lathe(210, [(118, 4), (124, 30), (150, 32), (176, 28), (182, 4)], STEEL_C, 12, 12, 0.35)
m.limb('arm_l', 80, 140, 0)
m.tube(spline([(82, 140, 0, 5), (58, 160, 8, 5), (52, 184, 12, 5)], 4), SP_DK, 6)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 22, 204, 0)
    m.tube([(128 + s * 22, 204, 0, 5.5), (128 + s * 24, 238, 4, 5.5)], SP_DK, 6)
    m.ball((128 + s * 28, 250, 12), (16, 9, 22), SHOE, 7, 4)
finish(m)
