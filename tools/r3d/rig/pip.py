"""Pumpkin Pip. Run: blender -b --python pip.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a_pip as A  # noqa: E402

if __name__ == '__main__':
    A.build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), A.BONES, A.clips())
