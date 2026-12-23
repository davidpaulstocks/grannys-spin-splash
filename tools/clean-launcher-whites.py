"""Removes the white that the launcher cutter leaves behind: enclosed gaps (between a bow and its string, inside
handles and frames) and the light halo along edges. Pure numpy/scipy. Importable (clean_rgba) and runnable:
  python3 tools/clean_launcher_whites.py [ids...]   (in place; originals backed up to _art_inbox/launchers-original/)
A near-white region is a gap when it is bounded by dark outline and is mostly pure white (or is huge); small
specular highlights sit inside painted colour (no dark ring) and are kept."""
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

NEAR = 238          # all channels at or above this count as near-white
SAT = 14            # and spread (max-min) at most this
HALO = 205          # edge pixels this light and unsaturated are halo
MAX_KB = 42
DIR = "public/sprites/rig/launchers"
BACKUP = os.environ.get("LAUNCHER_BACKUP", "_art_inbox/launchers-original")
# Launchers whose design has big legitimately white parts (snow, ghost, penguin belly, rocket body): strict rule only.
STRICT_ONLY = {"rainbow_rocket", "iceberg_cannon", "penguin_popper", "bubble_blitz", "summit_storm", "snowball_slinger",
               "ghost_gusher", "jellyfish_jet", "unicorn_sparkler", "blizzard_blaster", "alphorn_avalanche"}
# Mostly white by design: only the edge halo is shaved, no gap is cut.
NO_GAPS = {"rainbow_rocket", "iceberg_cannon"}
STRUCT = ndi.generate_binary_structure(2, 1)


def gap_mask(a, strict=False):
    """Boolean mask of enclosed near-white gap pixels (plus their light anti-aliased rim)."""
    op = a[..., 3] > 200
    rgb = a[..., :3].astype(int)
    mn, mx = rgb.min(2), rgb.max(2)
    nw = op & (mn >= NEAR) & ((mx - mn) <= SAT)
    lab, k = ndi.label(nw)
    if k == 0:
        return np.zeros_like(op)
    idx = np.arange(1, k + 1)
    area = ndi.sum(nw, lab, idx)
    pure = ndi.sum(nw & (mn >= 250), lab, idx)
    dark = op & (rgb.mean(2) < 100)
    lit = ndi.sum(np.where(nw, mn, 0), lab, idx) / np.maximum(area, 1)  # mean of the lightest channel
    keep = np.zeros(k + 1, bool)
    boxes = ndi.find_objects(lab)
    for i, sl in enumerate(boxes, start=1):
        if area[i - 1] < 6:
            continue
        pad = tuple(slice(max(0, s.start - 3), s.stop + 3) for s in sl)
        m = lab[pad] == i
        ring = ndi.binary_dilation(m, iterations=2) & ~m
        dr = dark[pad][ring].mean() if ring.any() else 0
        pf = pure[i - 1] / area[i - 1]
        big = area[i - 1] >= 1500
        ar = area[i - 1]
        if big or (pf >= 0.5 and dr >= 0.15) or (not strict and ((ar >= 150 and dr >= 0.3) or (ar >= 250 and lit[i - 1] >= 244 and dr >= 0.1))):
            keep[i] = True
    gaps = keep[lab]
    soft = op & (mn >= HALO) & ((mx - mn) <= 30)
    for _ in range(2):  # take the anti-aliased rim of a gap too
        gaps = gaps | (ndi.binary_dilation(gaps, STRUCT) & soft)
    return gaps


def clean_rgba(img, strict=False, no_gaps=False):
    """Returns (cleaned RGBA image, mask of the pixels made transparent)."""
    a = np.array(img.convert("RGBA"))
    gaps = np.zeros(a.shape[:2], bool) if no_gaps else gap_mask(a, strict)
    a[gaps, 3] = 0
    op = a[..., 3] > 0
    rgb = a[..., :3].astype(int)
    mn, mx = rgb.min(2), rgb.max(2)
    soft = (mn >= HALO) & ((mx - mn) <= 30)
    removed = gaps.copy()
    for _ in range(2):  # shave the halo off every edge, inside and out
        edge = op & ndi.binary_dilation(~op, STRUCT) & soft
        a[edge, 3] = 0
        removed |= edge
        op = a[..., 3] > 0
    # transparent pixels borrow the nearest painted colour so filtering never pulls in white
    _, (iy, ix) = ndi.distance_transform_edt(~op, return_indices=True)
    a[~op, :3] = a[iy[~op], ix[~op], :3]
    return Image.fromarray(a), removed


def save_fit(img, path):
    for q in range(84, 40, -4):
        img.save(path, quality=q, method=4, exact=True)
        if os.path.getsize(path) <= MAX_KB * 1024:
            return q
    return q


def main(ids):
    os.makedirs(BACKUP, exist_ok=True)
    for f in sorted(os.listdir(DIR)):
        n = f[:-5]
        if not f.endswith(".webp") or (ids and n not in ids) or n[-2:] in ("_a", "_b", "_c"):
            continue
        p = f"{DIR}/{f}"
        b = f"{BACKUP}/{f}"
        if not os.path.exists(b):
            shutil.copy(p, b)
        src = Image.open(b)
        out, rem = clean_rgba(src, n in STRICT_ONLY, n in NO_GAPS)
        assert out.size == src.size
        q = save_fit(out, p)
        print(n, "removed", int(rem.sum()), "q", q, round(os.path.getsize(p) / 1024, 1), "KB")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
