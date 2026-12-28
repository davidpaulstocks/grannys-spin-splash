"""Finishes the Blender renders: paper grain, a wash that varies, a thin wobbling Ink line, trim, WebP.

    python3 tools/standins/finish.py RAW_DIR public/sprites/carnival/standins
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

INK = np.array([31, 33, 56], float)
CLOUD = 340
# name: (longest side, line width, line strength, quality)
OUT = {
    **{n: (CLOUD, 3.4, 0.9, 76) for n in ('cloud_a', 'cloud_b', 'cloud_c', 'rain_a', 'rain_b')},
    'pinata': (320, 3.0, 0.95, 76),
    'balloon': (240, 3.0, 0.95, 76),
    'crown': (140, 2.6, 0.95, 80),
    'hat': (130, 2.6, 0.95, 80),
}


def noise(rnd, h, w, cell):
    """Smooth noise about 0, one bump every `cell` px."""
    small = rnd.random((max(2, h // cell + 2), max(2, w // cell + 2)))
    im = Image.fromarray((small * 255).astype('uint8')).resize((w, h), Image.BICUBIC)
    return np.asarray(im, float) / 255 - 0.5


def finish(src, dst, side, line, strength, quality, seed):
    rnd = np.random.default_rng(seed)
    im = Image.open(src).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    pad = int(line) + 3
    k = (side - 2 * pad) / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    page = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad))
    page.paste(im, (pad, pad))
    a = np.asarray(page, float)
    h, w = a.shape[:2]
    alpha = a[..., 3] / 255
    # A cloud's washes pool; paper and gold stay clean.
    deep = 1 if side == CLOUD else 0.4
    wash = 1 + 0.055 * deep * noise(rnd, h, w, 26) + 0.05 * deep * noise(rnd, h, w, 7) + 0.035 * (rnd.random((h, w)) - 0.5)
    wash = np.minimum(wash, 1 + 0.02 * (side != CLOUD))
    rgb = np.clip(a[..., :3] * wash[..., None], 0, 255)
    # The Ink line: the shape grown by a width that wanders, at 4x so its edge is clean.
    big = page.getchannel('A').resize((w * 4, h * 4), Image.BICUBIC)
    soft = np.asarray(big.filter(ImageFilter.GaussianBlur(line * 2.2)), float) / 255
    level = 0.20 + 0.22 * noise(rnd, h * 4, w * 4, 90)
    grown = Image.fromarray(((soft > level) * 255).astype('uint8')).resize((w, h), Image.LANCZOS)
    ink = np.asarray(grown, float) / 255 * strength
    out_a = alpha + ink * (1 - alpha)
    mixed = (rgb * alpha[..., None] + INK * (ink * (1 - alpha))[..., None]) / np.maximum(out_a, 1e-4)[..., None]
    page = Image.fromarray(np.dstack([mixed, out_a * 255]).clip(0, 255).astype('uint8'))
    page.save(dst, 'WEBP', quality=quality, method=6, alpha_quality=80)
    return page.size, os.path.getsize(dst)


raw, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
total = 0
for i, (name, spec) in enumerate(OUT.items()):
    size, n = finish(f'{raw}/{name}.png', f'{out}/{name}.webp', *spec, seed=i + 1)
    total += n
    print(f'{name:10} {size[0]:4} x {size[1]:<4} {n:6} bytes')
print('total', total)
