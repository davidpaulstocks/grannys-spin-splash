"""Cuts the stills of rig-picture.py into game pictures: python3 tools/r3d/rig/rig-pictures.py d_lava=disco_lava ...
Each becomes public/sprites/visitors/<id>.webp and <id>_flung.webp: 256 square, cut close, an Ink line round it like the paintings'."""
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageFilter

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '../../../public/sprites/visitors')
blender = os.environ.get('BLENDER', '/opt/homebrew/bin/blender')
INK = (31, 33, 56)
for pair in sys.argv[1:]:
    rig, name = pair.split('=')
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([blender, '-b', '--factory-startup', '--python-exit-code', '1', '--python', os.path.join(here, 'rig-picture.py'), '--', rig, d],
                       check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})
        for shot, end in (('stand', ''), ('flung', '_flung')):
            im = Image.open(f'{d}/{rig}-{shot}.png').convert('RGBA')
            line = Image.new('RGBA', im.size, (*INK, 0))
            line.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(0.8)))
            line.alpha_composite(im)
            box = line.getbbox()
            cut = line.crop(box)
            k = 246 / max(cut.size)
            cut = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)
            pic = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
            pic.alpha_composite(cut, ((256 - cut.width) // 2, (256 - cut.height) // 2))
            to = os.path.join(out, f'{name}{end}.webp')
            pic.save(to, 'WEBP', quality=84, method=6)
            print(name + end, os.path.getsize(to), 'bytes')
