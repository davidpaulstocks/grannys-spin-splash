"""Robot vacuum: a round blue robot vac seen from the front, with a gold coin on its top, a bumper and a sensor eye."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

BLUE_B, BLUE_D, BUMP, WIN = '#4f8fd0', '#34659f', '#3a4f78', '#1d2a45'
m = Creature('robot_vacuum').part('body')
m.ball((128, 130, 0), (110, 82, 40), BLUE_B, 16, 10)
m.ball((128, 138, 26), (96, 68, 22), mix(BLUE_B, WHITE, 0.15), 14, 8)
m.tube(spline([(28, 150, 20, 8), (50, 192, 30, 9), (128, 206, 34, 9), (206, 192, 30, 9), (228, 150, 20, 8)], 12), BUMP, 7)
# The sensor eye and a button strip.
m.ball((128, 160, 60), (30, 16, 8), WIN, 12, 5)
m.part('ok_face')
m.ball((118, 160, 68), (5, 6, 3), '#7ce4ff', 6, 3)
m.ball((138, 160, 68), (5, 6, 3), '#7ce4ff', 6, 3)
m.part('hit_face')
m.tube([(112, 154, 69, 2), (124, 166, 69, 2)], '#7ce4ff', 4)
m.tube([(112, 166, 69, 2), (124, 154, 69, 2)], '#7ce4ff', 4)
m.tube([(132, 154, 69, 2), (144, 166, 69, 2)], '#7ce4ff', 4)
m.tube([(132, 166, 69, 2), (144, 154, 69, 2)], '#7ce4ff', 4)
m.part('body')
m.ball((124, 82, 40), (36, 20, 12), '#2d4a7a', 9, 5)
# The coin riding on top.
m.ball((128, 62, 24), (34, 32, 11), '#f2c548~gold', 12, 6)
m.ball((128, 62, 33), (22, 21, 4), '#eab84e~gold', 10, 4)
m.tube([(206, 78, 20, 3), (222, 62, 24, 3)], WHITE, 4)
m.ball((222, 60, 24), 7, WHITE, 6, 4)
for x in (46, 210):
    m.ball((x, 186, 8), (12, 10, 14), BUMP, 6, 4)
finish(m)
