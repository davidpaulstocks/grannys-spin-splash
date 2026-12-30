"""Slug Thug. Run: blender -b --python slug.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a_slug as A  # noqa: E402

if __name__ == '__main__':
    A.build('slug').export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), A.BONES, A.clips(False))
