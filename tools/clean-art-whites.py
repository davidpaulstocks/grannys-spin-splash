"""Batch driver: runs the launcher white cleanup (tools/clean-launcher-whites.py) over directories of painted art.
  python3 tools/clean-art-whites.py [--report out.json] [--dry] dir-or-file ...
Originals are kept in $ART_BACKUP (default _art_inbox/art-originals/, gitignored), mirrored by path; a picture is never
re-cleaned from its own output (the backup is always the source). Size is never changed; the webp stays within +10% of the
original size. A picture is left untouched when nothing is removed. Rule per picture: normal rules; above SWITCH of the opaque
area the strict rule; above HALO_ONLY only the halo shave (no_gaps). Anything removing over LIMIT is flagged for a look."""
import importlib.util
import json
import multiprocessing as mp
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("clean_whites", os.path.join(HERE, "clean-launcher-whites.py"))
_clean = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_clean)

BACKUP = os.environ.get("ART_BACKUP", "_art_inbox/art-originals")
LIMIT = 0.03        # removal above this share of the opaque area is flagged for a look
SWITCH = 0.06       # normal rule removing more than this falls back to strict
HALO_ONLY = 0.12    # strict removing more than this falls back to the halo shave only
GROWTH = 1.10
# Pale or white by design: always the strict rule, never the looser gap rule.
PALE = ("ghost", "snow", "ice", "cloud", "penguin", "chef", "foam", "wedding", "polar", "yeti", "skeleton", "bone", "moon",
        "cotton", "bubble", "coin", "record", "pearl", "frost", "sheep", "swan", "dove", "egg", "sugar", "milk", "cream")


# Pictures where any enclosed-white cut damages the art (a white belly, a snowball's face, a sheet): halo shave only.
HALO_ONLY_NAMES = ("grizzle", "dust_sheet", "peg_crab", "expedition_tent")
NEAR_EDGE_PX = 12   # a limb gap sits close to the silhouette; an eye or a window deep inside a face or body does not
BIG_GAP = 0.03      # ...unless it is huge (share of the opaque area)


def clean(src, strict, no_gaps):
    """The launcher cleanup, but a gap is cut only when it is near the silhouette or huge (eyes, teeth, windows stay)."""
    a = np.array(src.convert("RGBA"))
    op = a[..., 3] > 0
    if no_gaps:
        return _clean.clean_rgba(src, strict, True)
    g = _clean.gap_mask(a, strict)
    lab, k = ndi.label(g)
    if k:
        edt = ndi.distance_transform_edt(op)
        total = max(1, int(op.sum()))
        keep = np.zeros(k + 1, bool)
        for i, sl in enumerate(ndi.find_objects(lab), start=1):
            m = lab[sl] == i
            if m.sum() / total >= BIG_GAP or edt[sl][m].min() <= NEAR_EDGE_PX:
                keep[i] = True
        gaps = keep[lab]
    else:
        gaps = g
    return _finish(a, gaps)


def _finish(a, gaps):
    """The halo shave and colour borrowing of clean_rgba, given the gap mask to cut."""
    a = a.copy()
    a[gaps, 3] = 0
    op = a[..., 3] > 0
    rgb = a[..., :3].astype(int)
    mn, mx = rgb.min(2), rgb.max(2)
    soft = (mn >= _clean.HALO) & ((mx - mn) <= 30)
    removed = gaps.copy()
    for _ in range(2):
        edge = op & ndi.binary_dilation(~op, _clean.STRUCT) & soft
        a[edge, 3] = 0
        removed |= edge
        op = a[..., 3] > 0
    _, (iy, ix) = ndi.distance_transform_edt(~op, return_indices=True)
    a[~op, :3] = a[iy[~op], ix[~op], :3]
    return Image.fromarray(a), removed


def files(args):
    out = []
    for a in args:
        if os.path.isfile(a):
            out.append(a)
        for r, _, fs in os.walk(a):
            out += [os.path.join(r, f) for f in fs if f.endswith(".webp")]
    return sorted(set(out))


def encode(img, path, orig_size):
    cap = orig_size * GROWTH
    q = 92
    while True:
        img.save(path, quality=q, method=4, exact=True)
        if os.path.getsize(path) <= cap or q <= 40:
            return q
        q -= 4


def work(p):
    try:
        b = os.path.join(BACKUP, os.path.relpath(p, "public/sprites") if p.startswith("public/sprites") else p)
        if not os.path.exists(b):
            os.makedirs(os.path.dirname(b), exist_ok=True)
            shutil.copy(p, b)
        src = Image.open(b)
        if src.mode != "RGBA":
            return dict(p=p, status="skip-no-alpha")
        opaque = max(1, int((np.array(src)[..., 3] > 0).sum()))
        name = os.path.basename(p)[:-5]
        pale = any(k in name for k in PALE)
        mode = "strict" if pale else "normal"
        out, rem = clean(src, pale, any(k in name for k in HALO_ONLY_NAMES))
        frac = rem.sum() / opaque
        if frac > SWITCH and mode == "normal":
            out, rem = clean(src, True, False)
            mode, frac = "strict", rem.sum() / opaque
        flag = bool(frac > LIMIT)
        if frac > HALO_ONLY:
            out, rem = clean(src, True, True)
            mode, frac, flag = "halo-only", rem.sum() / opaque, True
        if rem.sum() == 0:
            shutil.copy(b, p)
            return dict(p=p, status="unchanged", mode=mode, frac=0.0)
        assert out.size == src.size
        osz = os.path.getsize(b)
        q = encode(out, p, osz)
        return dict(p=p, status="cleaned", mode=mode, frac=round(float(frac), 4), flag=flag, q=q,
                    kb0=round(osz / 1024, 1), kb1=round(os.path.getsize(p) / 1024, 1))
    except Exception as e:  # keep the batch going
        return dict(p=p, status="error", err=repr(e))


def main(argv):
    rep, dry = None, False
    args = []
    it = iter(argv)
    for a in it:
        if a == "--report":
            rep = next(it)
        elif a == "--dry":
            dry = True
        else:
            args.append(a)
    fl = files(args)
    if dry:
        print(len(fl), "files")
        return
    with mp.Pool() as pool:
        res = pool.map(work, fl, chunksize=2)
    if rep:
        json.dump(res, open(rep, "w"), indent=1)
    c = [r for r in res if r["status"] == "cleaned"]
    print(len(res), "files;", len(c), "cleaned;", sum(1 for r in res if r["status"] == "unchanged"), "unchanged;",
          sum(1 for r in res if r["status"] == "error"), "errors;", sum(1 for r in c if r["flag"]), "flagged")


if __name__ == "__main__":
    main(sys.argv[1:])
