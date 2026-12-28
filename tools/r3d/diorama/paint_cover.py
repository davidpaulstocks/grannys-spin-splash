"""Paints the diorama's cover, a round bush and a ball-shaped tree, by code in the painted Garden's own colours.

Usage: python3 tools/r3d/diorama/paint_cover.py public/r3d/diorama
Writes `garden_cover.webp`: the bush on the left, the tree on the right (boxes in src/r3d/diorama/occluder.data.ts). Hand-written; no AI.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

S = 2
W, H = 768, 640
INK = (18, 34, 58)
LIGHT, MID, DARK, DEEP = (146, 208, 150), (114, 180, 134), (88, 150, 122), (68, 122, 112)
rng = np.random.default_rng(11)


def layer():
    m = Image.new('L', (W * S, H * S), 0)
    return m, ImageDraw.Draw(m)


def disc(d, x, y, r):
    d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), fill=255)


def wobble(m, amount=3.2, soft=7):
    """A hand's unevenness along every edge."""
    a = np.array(m).astype(float)
    dy, dx = (nd.gaussian_filter(rng.normal(0, 1, a.shape), soft * S) for _ in range(2))
    k = amount * S / max(dx.std(), 1e-6)
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    return nd.map_coordinates(a, (y + dy * k * .5, x + dx * k * .5), order=1)


def ring_of(cx, cy, rx, ry, a0, a1, r, step):
    """Puffs of uneven size along an arc."""
    out, a = [], a0
    while a < a1:
        k = r * rng.uniform(.74, 1.24)
        out.append((cx + np.cos(a) * rx, cy + np.sin(a) * ry, k))
        a += step * k / r
    return out


def leaves(core, puffs, box, floor=None):
    """One leafy mass: its shape, three washes of shade, ink round it and a few inner scallops. Returns RGBA."""
    m, d = layer()
    for x, y, rx, ry in core:
        d.ellipse(((x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S), fill=255)
    for p in puffs:
        disc(d, *p)
    shape = wobble(m) > 127
    if floor:
        shape[int(floor * S):] = False
    cx, cy, w, h = box
    y, x = np.mgrid[:H * S, :W * S] / S
    # Shade gathers low and to the right: the sun is up on the left.
    low = ((x - cx) / w * .55 + (y - cy) / h * .85)
    rgb = np.empty((H * S, W * S, 3))
    rgb[:] = LIGHT
    for at, colour, r in ((-.12, MID, 25), (.17, DARK, 22), (.43, DEEP, 19)):
        t, td = layer()
        for _ in range(230):
            px, py = cx + rng.uniform(-.6, .6) * w, cy + rng.uniform(-.6, .6) * h
            if (px - cx) / w * .55 + (py - cy) / h * .85 > at + rng.normal(0, .045):
                disc(td, px, py, r * rng.uniform(.5, 1.1))
        a = nd.gaussian_filter(wobble(t, 2, 4) / 255, .8 * S)[..., None] * .92
        rgb = rgb * (1 - a) + np.array(colour) * a
    grain = nd.gaussian_filter(rng.normal(0, 1, rgb.shape[:2]), 5 * S)
    rgb *= 1 + (grain / grain.std() * .018)[..., None]
    # A warm rim where the sun strikes.
    inside = nd.gaussian_filter(shape.astype(float), 7 * S)
    lit = np.clip(nd.shift(inside, (-9 * S, -8 * S), order=1) * -1 + inside, 0, 1) * np.clip(.4 - low, 0, 1)
    rgb += (np.array((255, 246, 190)) - rgb) * np.clip(lit * 1.9, 0, .62)[..., None]
    ink = shape & ~nd.binary_erosion(shape, iterations=int(3 * S))
    s, sd = layer()
    for _ in range(5):
        a, k = rng.uniform(0, 2 * np.pi), rng.uniform(.15, .3)
        px, py = cx + np.cos(a) * w * k, cy + np.sin(a) * h * k
        for i in range(3):
            q = 12 - i * 2
            sd.arc(((px + i * 17 - q) * S, (py - i * 7 - q) * S, (px + i * 17 + q) * S, (py - i * 7 + q) * S), 175, 350, fill=255, width=int(3.2 * S))
    ink |= (wobble(s, 1.5, 4) > 120) & shape
    rgb[ink] = INK
    return np.dstack([rgb, shape * 255.])


def over(under, top):
    a = top[..., 3:] / 255
    out = under.copy()
    out[..., :3] = under[..., :3] * (1 - a) + top[..., :3] * a
    out[..., 3] = np.maximum(under[..., 3], top[..., 3])
    return out


def trunk(x, top, foot, half):
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    p = [(x - half, top), (x + half, top), (x + half * .9, foot - 70), (x + half * 1.9, foot), (x + half * .5, foot - 9), (x - half * .4, foot), (x - half * 1.8, foot - 3), (x - half * .95, foot - 66)]
    d.polygon([(a * S, b * S) for a, b in p], fill=(190, 132, 86, 255))
    a = np.array(im).astype(float)
    m = wobble(Image.fromarray(a[..., 3].astype(np.uint8)), 2, 9) > 127
    _, xx = np.mgrid[:H * S, :W * S] / S
    a[..., :3] = np.array((196, 138, 90))
    a[(xx > x + half * .15)] = [150, 98, 74, 255]
    a[(xx < x - half * .55)] = [226, 172, 112, 255]
    lines = Image.new('L', (W * S, H * S), 0)
    ld = ImageDraw.Draw(lines)
    for i, off in enumerate((-.45, .05, .5)):
        ld.line([((x + half * off + np.sin(t * 5 + i) * 2.5) * S, (top + (foot - top) * t) * S) for t in np.linspace(.12 + i * .1, .62 + i * .1, 12)], fill=255, width=int(2.4 * S))
    ink = (m & ~nd.binary_erosion(m, iterations=int(2.6 * S))) | ((np.array(lines) > 0) & m)
    a[ink, :3] = INK
    # The leaves' own shade falls on the wood.
    y = np.mgrid[:H * S, :W * S][0] / S
    a[..., :3] *= (1 - np.clip((top + 95 - y) / 95, 0, 1) * .45)[..., None]
    a[..., 3] = m * 255.
    return a


def blades(x0, x1, foot, tall):
    """A fringe of grass at the foot, so nothing stands on a cut edge."""
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i in range(int((x1 - x0) / 7)):
        x = rng.uniform(x0, x1)
        edge = 1 - abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 3
        h, w, lean = tall * rng.uniform(.5, 1.1) * (.45 + .55 * edge), rng.uniform(5, 9), rng.normal(0, 13)
        c = [(104, 168, 124), (84, 146, 116), (128, 188, 134)][i % 3]
        p = [(x - w / 2, foot), (x - w * .3 + lean * .4, foot - h * .55), (x + lean, foot - h), (x + w * .5 + lean * .4, foot - h * .5), (x + w / 2, foot)]
        q = [(a * S, b * S) for a, b in p]
        d.polygon(q, fill=(*c, 255))
        d.line(q, fill=(*INK, 255), width=int(2 * S), joint='curve')
    return np.array(im).astype(float)


def main():
    pic = np.zeros((H * S, W * S, 4))
    # The bush: a broad mound, 0..420.
    foot = 620
    core = [(205, 515, 152, 104), (120, 545, 86, 70), (300, 540, 84, 78)]
    puffs = ring_of(205, 520, 172, 128, np.pi * .98, np.pi * 2.02, 32, .27)
    pic = over(pic, leaves(core, puffs + [(38, 585, 30), (374, 585, 30)], (205, 510, 370, 260), foot - 6))
    pic = over(pic, blades(12, 400, foot, 44))
    # The tree: a clipped ball on a stout trunk, 440..768.
    pic = over(pic, trunk(604, 250, foot - 4, 27))
    ball = [(604, 168, 118, 118)]
    pic = over(pic, leaves(ball, ring_of(604, 168, 126, 126, 0, np.pi * 1.97, 31, .25), (604, 168, 310, 310)))
    pic = over(pic, blades(540, 668, foot, 30))
    im = Image.fromarray(np.clip(pic, 0, 255).astype(np.uint8))
    solid = np.array(im)
    i = nd.distance_transform_edt(solid[..., 3] < 128, return_distances=False, return_indices=True)
    solid[..., :3] = solid[i[0], i[1], :3]
    im = Image.fromarray(solid).resize((W, H), Image.LANCZOS)
    im.save(f'{sys.argv[1]}/garden_cover.webp', quality=82, alpha_quality=90, method=6)
    a = np.array(im)[..., 3] > 40
    for x0, x1 in ((0, 425), (425, W)):
        ys, xs = np.nonzero(a[:, x0:x1])
        print('box', xs.min() + x0, ys.min(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)


main()
