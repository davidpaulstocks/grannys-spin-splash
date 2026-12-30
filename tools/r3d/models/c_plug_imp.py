"""A white mains plug saluting, with a curly cord for a tail."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

PLUG, PLUG_DK, PRONG, SKIN = '#efece4', '#c9c4b8', '#d9a847~gold', '#efece4'
m = Creature('plug_imp').part('body')
m.box((128, 146, 0), (104, 116, 76), PLUG, 14)
m.box((128, 192, 2), (96, 22, 54), PLUG_DK, 6)
for x in (104, 128, 152):
    m.box((x, 62, 0), (11, 50, 11), PRONG, 2)
face = Egg((128, 146, 0), (44, 46, 28))
m.eyes(face, [(110, 136), (146, 136)], 11, look=(1, 1), skin='#d9d4c8')
m.part('ok_face')
m.tube(spline([(106, 164, 27, 2.6), (128, 176, 29, 2.6), (152, 162, 27, 2.6)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(106, 172, 27, 2.6), (128, 164, 29, 2.6), (152, 172, 27, 2.6)], 4), INK, 4)
m.part('body')
m.limb('tail', 128, 196, 0)
m.tube(spline([(132, 196, 0, 4), (160, 214, 4, 4), (184, 208, 6, 4), (200, 222, 6, 4)], 8), INK, 6)
m.limb('arm_r', 176, 150, 0)
m.tube(spline([(172, 150, 0, 5), (196, 138, 8, 5), (186, 108, 12, 5)], 5), PLUG_DK, 6)
m.ball((186, 102, 12), 9, PLUG, 7, 4)
m.limb('arm_l', 80, 150, 0)
m.tube(spline([(84, 150, 0, 5), (62, 168, 6, 5), (54, 190, 10, 5)], 5), PLUG_DK, 6)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 22, 196, 0)
    m.tube([(128 + s * 22, 196, 0, 5), (128 + s * 24, 236, 4, 5)], PLUG_DK, 6)
    m.ball((128 + s * 28, 248, 10), (14, 8, 18), '#7d4f35', 7, 4)
finish(m)
