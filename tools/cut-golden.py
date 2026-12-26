#!/usr/bin/env python3
"""Cuts the golden creature sheet (3 x 2, on a shaded blue-grey ground, not white) into
public/sprites/golden/<id>.webp, each tight-cropped to a 256 px long side.
Usage: python3 tools/cut-golden.py [sheet.jpg]   (default _art_inbox/golden/sheet-golden.jpg)
The ids, in reading order, are IDS below; keep in step with src/scenes/carnival/golden/goldenPictures.data.ts."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

IDS = ["rubber_duck", "cupcake", "balloons", "seagull", "pigeon", "dust_bunny"]
LONG = 256
PAD = 4

def cut(path, out_dir):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    lum = 0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]
    # Gold is warm (red well above blue); the outline is dark; the ground is cool and light.
    fg = ((a[..., 0] - a[..., 2]) > 24) | (lum < 125)
    fg = ndi.binary_closing(fg, iterations=3)
    fg = ndi.binary_fill_holes(fg)
    # Holes the fill closed (between balloon strings, inside the headphones) keep the ground: cool and light.
    fg &= ~(((a[..., 2] - a[..., 0]) > -6) & (lum > 150))
    fg = ndi.binary_opening(fg, iterations=1)
    for i, name in enumerate(IDS):
        cx0, cx1 = (i % 3) * w // 3, (i % 3 + 1) * w // 3
        cy0, cy1 = (i // 3) * h // 2, (i // 3 + 1) * h // 2
        cell = np.zeros_like(fg)
        cell[cy0:cy1, cx0:cx1] = fg[cy0:cy1, cx0:cx1]
        # Group nearby pieces (the sparkles belong with the character), keep the biggest group.
        grown = ndi.binary_dilation(cell, iterations=22)
        lab, n = ndi.label(grown)
        if n == 0:
            raise SystemExit(f"nothing found for {name}")
        sizes = ndi.sum(cell, lab, range(1, n + 1))
        keep = lab == (int(np.argmax(sizes)) + 1)
        mask = cell & keep
        ys, xs = np.where(mask)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        alpha = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = im.copy().convert("RGBA")
        rgba.putalpha(alpha)
        crop = rgba.crop((x0, y0, x1, y1))
        s = LONG / max(crop.size)
        crop = crop.resize((max(1, round(crop.width * s)), max(1, round(crop.height * s))), Image.LANCZOS)
        canvas = Image.new("RGBA", (crop.width + 2 * PAD, crop.height + 2 * PAD), (0, 0, 0, 0))
        canvas.paste(crop, (PAD, PAD))
        canvas.save(f"{out_dir}/{name}.webp", quality=82, method=6)
        print(name, canvas.size)

if __name__ == "__main__":
    import os
    os.makedirs("public/sprites/golden", exist_ok=True)
    cut(sys.argv[1] if len(sys.argv) > 1 else "_art_inbox/golden/sheet-golden.jpg", "public/sprites/golden")
