"""A smirking silver tea tray with a teacup riding on it."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

SIL, SIL_DK, CUP, TEA = '#c9d0da~gold', '#8e98a8', '#f6f1e6', '#8a5a38'
m = Creature('tea_tray_saucer').part('body')
tray = m.egg((128, 150, 0), (108, 64, 24), SIL, 10, 6)
ring = [(128 + math.cos(a) * 108, 150 + math.sin(a) * 64, 8, 5) for a in [i * math.pi / 12 for i in range(24)]]
m.tube(ring, SIL_DK, 7, 1.0, True)
m.ball((128, 150, 10), (84, 46, 6), '#dfe4ec', 10, 5)
m.lathe(168, [(86, 4), (90, 16), (110, 21), (118, 14)], CUP, 12, 34, 1.0)
m.ball((168, 90, 34), (17, 6, 17), TEA, 10, 3)
m.tube(spline([(186, 96, 34, 3), (198, 100, 34, 3), (190, 112, 34, 3)], 4), CUP, 5)
m.eyes(tray, [(108, 146), (146, 146)], 10, look=(2, 1), skin='#c0c8d2')
m.part('ok_face')
m.tube(spline([(108, 168, 12, 2.4), (130, 176, 14, 2.4), (156, 162, 12, 2.4)], 4), INK, 4)
m.part('hit_face')
m.tube(spline([(108, 172, 12, 2.4), (130, 164, 14, 2.4), (156, 176, 12, 2.4)], 4), INK, 4)
m.part('body')
finish(m)
