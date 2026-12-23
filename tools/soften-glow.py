"""Turns a hard-edged pale glow disc around a lit bulb into a soft translucent glow.
  python3 tools/soften-glow.py public/sprites/visitors/gloom_idle.webp ...
Originals go to _art_inbox/art-originals/ (gitignored) first. The bulb (saturated yellow-orange) is found, the pale pixels
within RADIUS of it fade smoothly to nothing toward the disc's edge; the bulb itself keeps full opacity."""
import os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

BACKUP = "_art_inbox/art-originals"
RADIUS = 1.0  # multiplier of the disc's measured radius


def soften(path):
    rel = os.path.relpath(path)
    bak = os.path.join(BACKUP, rel)
    if not os.path.exists(bak):
        os.makedirs(os.path.dirname(bak), exist_ok=True)
        shutil.copy2(path, bak)
    a = np.array(Image.open(bak).convert("RGBA")).astype(np.float32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    pale = (np.minimum(np.minimum(r, g), b) > 170) & (al > 200) & (b > 120) & (r > 235)
    bulb = (r > 215) & (g > 130) & (g < 230) & (b < 165) & (al > 200) & (r - b > 70)
    lab, n = ndi.label(bulb)
    if n == 0:
        return False
    big = np.argmax(ndi.sum(bulb, lab, range(1, n + 1))) + 1
    cy, cx = ndi.center_of_mass(lab == big)
    # the disc: the pale component that surrounds the bulb
    bys, bxs = np.nonzero(lab == big)
    reach = 2.6 * max(bys.max() - bys.min(), bxs.max() - bxs.min(), 8)  # the disc is a few bulb-sizes wide, never the body
    yy0, xx0 = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    near = np.sqrt((yy0 - cy) ** 2 + (xx0 - cx) ** 2) < reach
    plab, pn = ndi.label((pale | ndi.binary_dilation(lab == big, iterations=8)) & near)
    disc = plab == plab[bys[0], bxs[0]]  # the component holding a bulb pixel (the centre of mass can sit off the bulb)
    ys, xs = np.nonzero(disc)
    if len(ys) < 200:
        return False
    rad = max(np.sqrt(((ys - cy) ** 2 + (xs - cx) ** 2).max()), 1.0) * RADIUS
    yy, xx = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    d = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2) / rad
    bulb_near = np.zeros(a.shape[:2], bool)  # the whole bulb (glass, cap, highlight) keeps full opacity
    ey, ex = (bys.min() + bys.max()) / 2 + 1, (bxs.min() + bxs.max()) / 2
    ry, rx = (bys.max() - bys.min()) / 2 + 8, (bxs.max() - bxs.min()) / 2 + 5
    bulb_near = ((yy0 - ey) / ry) ** 2 + ((xx0 - ex) / rx) ** 2 <= 1.0
    fall = np.clip(1.0 - d, 0, 1) ** 1.6
    out = a.copy()
    soft = disc & ~bulb_near
    out[..., 3][soft] = (255 * 0.8 * fall)[soft] * (al[soft] / 255)
    out[..., 0][soft] = 255; out[..., 1][soft] = 238; out[..., 2][soft] = 160
    Image.fromarray(out.astype(np.uint8)).save(path, quality=85, method=6)
    return True


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(p, soften(p))
