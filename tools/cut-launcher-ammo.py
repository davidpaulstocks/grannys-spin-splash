"""Cuts the launcher projectile sheets (six projectiles in a 3 x 2 grid on plain white, flying right) into
public/sprites/launchers/ammo/<id>.webp, one transparent picture per launcher, each at most 12 KB
(docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 7.5). A copy of tools/cut-boss-ammo.py with the paths changed.

  python3 tools/cut-launcher-ammo.py            every sheet listed in tools/launcher-ammo-sheets.json that exists
  python3 tools/cut-launcher-ammo.py 2 4        only sheets 2 and 4

The sheets wait in _art_inbox/launchers2/ammo/sheet-NN.jpeg (not in git). Pure numpy/scipy, a second or two a sheet.

How the white goes:
  1. Everything light that the page's border can reach (no channel under FLOOD) is background, glow or
     steam: it is un-matted from white ("colour to alpha"), so a pure white pixel becomes clear, a pink
     glow becomes a see-through red and an anti-aliased edge keeps only its ink. No white fringe is left.
  2. Enclosed white gaps (the middle of a hoop, the hole in a pan's handle) are cleared only from the
     seed points the JSON lists for that boss, or all of them for a boss marked "allHoles" (a
     horseshoe's nail holes). White that belongs to the picture (teeth, eyes, an egg, a bowling pin)
     has no seed and stays.
  3. Small loose pieces (sparkles, speed lines) are dropped; the JSON can keep them with "loose": true.
     A pale thing whose outline leaks (a puff of steam) is marked "solid": true: for it only paper-white is
     background, so its pale inside stays paint.
  5. Every projectile flies to the right: one painted the other way round is marked "flip": true and mirrored.
  4. Clear pixels borrow the nearest painted colour, so filtering never pulls a pale edge back in.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = "_art_inbox/launchers2/ammo"
OUT = "public/sprites/launchers/ammo"
SHEETS = "tools/launcher-ammo-sheets.json"
COLS, ROWS = 3, 2
FLOOD = 150        # the border flood passes through pixels whose darkest channel is at least this
HOLE = 232         # a seeded hole spreads through pixels at least this light
LOOSE = 0.05       # a loose piece under this share of the cell's biggest piece is dropped
PAPER = 236        # "solid": only pixels at least this light in every channel are paper
MARK = 0           # Gemini's corner mark (Flow sheets have none) is blanked: this many px of the bottom-right corner
OUT_PX = 160       # longest side of a cut picture
MAX_KB = 12
INK = None          # set by tools/launcherkit/cut.py to outline.navy; None leaves the sheet's line as painted
FOUR = ndi.generate_binary_structure(2, 1)
EIGHT = ndi.generate_binary_structure(2, 2)


def unmatte(rgb, mask):
    """Colour-to-alpha against white for the pixels of `mask`: returns (rgb, alpha) float arrays."""
    p = rgb.astype(np.float32)
    a = np.ones(p.shape[:2], np.float32)
    am = (255.0 - p[mask]).max(axis=1) / 255.0
    safe = np.maximum(am, 1e-3)[:, None]
    p[mask] = np.clip(255.0 - (255.0 - p[mask]) / safe, 0, 255)
    a[mask] = am
    return p, a


def cut_sheet(path, rows):
    im = np.array(Image.open(path).convert("RGB"))
    if INK is not None:
        im = INK(im)[0]  # every projectile's dark line becomes navy (tools/launcherkit/outline.py)
    h, w = im.shape[:2]
    if MARK:
        im[h - MARK:, w - MARK:] = 255
    mn = im.min(axis=2)
    light, _ = ndi.label(mn >= FLOOD, FOUR)
    edge = np.unique(np.concatenate([light[0], light[-1], light[:, 0], light[:, -1]]))
    bg = np.isin(light, edge[edge > 0])
    rgb, alpha = unmatte(im, bg)
    ch, cw = h // ROWS, w // COLS
    # Enclosed gaps: whatever the seeds reach.
    holes, n = ndi.label((mn >= HOLE) & ~bg, FOUR)
    gone = set()
    if n:
        hy, hx = np.array(ndi.center_of_mass(np.ones_like(mn), holes, np.arange(1, n + 1))).T
        hcell = (np.clip(hy // ch, 0, ROWS - 1) * COLS + np.clip(hx // cw, 0, COLS - 1)).astype(int)
        for i, row in enumerate(rows):
            if row.get("allHoles"):
                gone.update((np.nonzero(hcell == i)[0] + 1).tolist())
            for fx, fy in row.get("holes", []):
                x = int((i % COLS + fx) * cw)
                y = int((i // COLS + fy) * ch)
                if holes[y, x]:
                    gone.add(int(holes[y, x]))
                else:
                    print(f"  ! {row['id']}: seed ({fx}, {fy}) is not on enclosed white")
    if gone:
        gap = np.isin(holes, list(gone))
        # The gap's own anti-aliased rim goes with it.
        rim = ndi.binary_dilation(gap, EIGHT, iterations=2) & (mn >= FLOOD) & ~gap
        rgb2, a2 = unmatte(im, gap | rim)
        rgb[gap | rim] = rgb2[gap | rim]
        alpha[gap | rim] = a2[gap | rim]
    solid = alpha > 0.5
    lab, n = ndi.label(alpha > 0.12, EIGHT)
    idx = np.arange(1, n + 1)
    area = ndi.sum(solid, lab, idx)
    cy, cx = np.array(ndi.center_of_mass(np.ones_like(mn), lab, idx)).T if n else (np.array([]), np.array([]))
    cell = (np.clip(cy // ch, 0, ROWS - 1) * COLS + np.clip(cx // cw, 0, COLS - 1)).astype(int)
    out = []
    for i, row in enumerate(rows):
        if row["id"] == "_":
            continue
        mine = idx[cell == i]
        if len(mine) == 0:
            print(f"  ! {row['id']}: nothing in cell {i}")
            continue
        biggest = area[mine - 1].max()
        keep = mine if row.get("loose") else mine[area[mine - 1] >= LOOSE * biggest]
        m = np.isin(lab, keep)
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        a = np.where(m, alpha, 0)[y0:y1, x0:x1]
        c = rgb[y0:y1, x0:x1].copy()
        if row.get("solid"):
            # A pale thing with a leaky outline (a puff of steam): the border flood got inside and cleared it.
            # Only paper-white is background for this one: everything else inside its box is paint, holes filled.
            body = ndi.binary_fill_holes(mn[y0:y1, x0:x1] < PAPER)
            lab2, n2 = ndi.label(body, EIGHT)
            if n2:
                sizes = ndi.sum(body, lab2, np.arange(1, n2 + 1))
                body = np.isin(lab2, np.nonzero(sizes >= LOOSE * sizes.max())[0] + 1)
            a = np.where(body, 1.0, 0.0).astype(np.float32)
            c = im[y0:y1, x0:x1].astype(np.float32)
        if row.get("fill"):
            # A glassy thing (a soap bubble) whose pale inside the un-matte made clear: everything inside its
            # outline keeps at least this much cover, so it still reads on a dark sky.
            from scipy.spatial import ConvexHull
            from PIL import ImageDraw
            pts = np.argwhere(a > 0.2)[:, ::-1]
            hull = pts[ConvexHull(pts).vertices]
            poly = Image.new("L", (a.shape[1], a.shape[0]), 0)
            ImageDraw.Draw(poly).polygon([tuple(map(int, q)) for q in hull], fill=1)
            inside = ndi.binary_erosion(np.array(poly, bool), iterations=2)
            a = np.where(inside, np.maximum(a, row["fill"]), a)
            c = np.where(inside[..., None], im[y0:y1, x0:x1].astype(np.float32), c)
        # Clear pixels borrow the nearest painted colour.
        clear = a < 0.02
        if clear.any() and (~clear).any():
            _, (iy, ix) = ndi.distance_transform_edt(clear, return_indices=True)
            c[clear] = c[iy[clear], ix[clear]]
        tile = Image.fromarray(np.dstack([c, a * 255]).round().astype(np.uint8))
        if row.get("flip"):
            # Painted flying the wrong way (a drop point first): mirrored, so its round end leads to the right.
            tile = tile.transpose(Image.FLIP_LEFT_RIGHT)
        s = OUT_PX / max(tile.size)
        tile = tile.resize((max(1, round(tile.width * s)), max(1, round(tile.height * s))), Image.LANCZOS)
        dest = f"{OUT}/{row['id']}.webp"
        for q in range(90, 30, -4):
            tile.save(dest, "WEBP", quality=q, method=6, exact=True)
            if os.path.getsize(dest) <= MAX_KB * 1024:
                break
        out.append((row["id"], tile.size, q, round(os.path.getsize(dest) / 1024, 1)))
    return out


def main(only):
    os.makedirs(OUT, exist_ok=True)
    sheets = json.load(open(SHEETS))["sheets"]
    for n, rows in sheets.items():
        path = f"{SRC}/sheet-{int(n):02d}.jpeg"
        if (only and n not in only) or not os.path.exists(path):
            continue
        print(path)
        for name, size, q, kb in cut_sheet(path, rows):
            print(f"  {name:10s} {size[0]:3d}x{size[1]:3d}  q{q}  {kb} KB")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
