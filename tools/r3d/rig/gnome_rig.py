"""The Grim Gnome (docs/GARDEN_RIGALL_2026-12-30.md). Run: blender -b --python gnome_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a_biped as A  # noqa: E402

if __name__ == '__main__':
    A.build('gnome').export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), A.BONES, A.clips())
