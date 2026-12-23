"""One painting on white made into a cut-out mask, for cut.py (docs/LAUNCHER_PIPELINE.md, step 7).

The white goes the way tools/cut-launcher-states.py takes it (its `matte`: the paper reached from the edge,
enclosed gaps by its gap rule, the palest fringe, specks), and then three passes of this kit's own:
  1. plain paper: an enclosed patch the gap rule kept that is mostly pure white and touches ink is paper too
     (the space between a card's band and its fork, with a floating bubble in it, has too little ink round it
     for the gap rule);
  2. ground shadows: a pale, grey, flat region with no outline that touches the paper under the object;
  3. loose marks: detached thin strokes (motion lines) and tiny marks; a bigger detached piece is kept.
fixes.json can name what the rules get wrong (points and boxes are shares of the finished picture; `to_px`
turns them into pixels of the raw): "open", "keep", "area", "loose", "shadow": false. Not run on its own.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

import kit

WORK_SIDE = 830  # raws are shrunk (never grown) to about this many px a side: the size the gap rule was tuned at
PURE, PAPER_PURE, PAPER_RING = 250, 0.6, 0.25  # plain paper: this share of a patch at PURE or whiter, this much ink round it
SHADOW_PALE, SHADOW_SPREAD, SHADOW_FLAT = 170, 24, 6.0  # a shadow's lightest channel, its greyness (a pale pink cuff is 40), its flatness
SHADOW_TOUCH, SHADOW_MIN = 0.3, 0.004  # share of its rim on paper, least size as a share of the object
SHADOW_OPEN = 0.0035  # strokes thinner than this share of the picture's height are not shadow
SLIVER_OFF, SLIVER_DARK = 9, 0.15  # a blend of a found shadow's colour and white: how far off the line, how much darker
THIN = 0.004  # a detached piece no thicker than this share of the height (half its stroke) is a line
TINY = 0.0006  # a detached piece smaller than this share of the object is a mark
LOOSE_MAX = 0.03  # a detached piece bigger than this share of the object is a real part, whatever its shape
REACH = 0.05  # a named point picks a loose piece this near it (share of the height)
EIGHT = ndi.generate_binary_structure(2, 2)
NAMED = ("open", "keep", "area", "loose")  # fixes keys holding points: they need the finished box, so a second pass


def working(path, scale=None, size=None):
    """A raw picture as RGB at the working size, and the scale used (the same scale is passed in for the
    frames edited from it, so they stay comparable). `size` is frame a's working size: an edit returned at
    another resolution of the same canvas (the same shape within 1%) is resampled to it. A picture saved with
    a clear background is laid on white."""
    im = Image.open(path)
    if im.mode in ("RGBA", "LA", "PA") or "transparency" in im.info:
        paper = Image.new("RGBA", im.size, (255, 255, 255, 255))
        paper.alpha_composite(im.convert("RGBA"))
        im = paper
    im = im.convert("RGB")
    if size is not None and im.size != tuple(size) and abs(im.width * size[1] / (im.height * size[0]) - 1) < 0.01:
        return np.asarray(im.resize(tuple(size), Image.LANCZOS)), scale
    if scale is None:
        scale = min(1.0, WORK_SIDE / (im.width * im.height) ** 0.5)
    if scale < 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    return np.asarray(im), scale


def named(fx, key, pic):
    """The points (or boxes) of fixes key `key` that apply to picture `pic`, without their picture tag.
    An untagged entry applies to the rig frames a, b, c and the body (or to the card, in the card's block)."""
    entries = fx.get(key)
    if not isinstance(entries, list):
        return []
    size = 4 if key == "area" else 2
    out = []
    for entry in entries:
        tag = entry[size] if len(entry) > size else None
        if tag == pic or (tag is None and pic in ("card", "a", "b", "c", "body")):
            out.append(tuple(entry[:size]))
    return out


def paper_points(rgb, kept):
    """A point inside each patch the gap rule kept that is plainly paper (mostly pure white, some ink round it)."""
    st = kit.states()
    mn = rgb.min(axis=2)
    ink = rgb.mean(axis=2) < st.INK
    lab, _ = ndi.label(kept)
    pts = []
    for i, sl in enumerate(ndi.find_objects(lab), start=1):
        pad = tuple(slice(max(0, q.start - 6), q.stop + 6) for q in sl)
        m = lab[pad] == i
        if m.sum() < st.GAP_MIN:
            continue
        ring = ndi.binary_dilation(m, iterations=4) & ~m
        if (mn[pad][m] >= PURE).mean() >= PAPER_PURE and ink[pad][ring].mean() >= PAPER_RING:
            ys, xs = np.nonzero(m)
            j = np.argmin((ys - ys.mean()) ** 2 + (xs - xs.mean()) ** 2)
            pts.append((int(xs[j] + pad[1].start), int(ys[j] + pad[0].start)))
    return pts


def shadows(rgb, solid):
    """Ground shadows: pale, grey, flat regions with no outline whose rim lies mostly on paper, in the lower
    half of the object. The art outlines everything it paints, so such a region is not part of the toy."""
    mn, mx = rgb.min(axis=2).astype(int), rgb.max(axis=2).astype(int)
    cand = solid & (mn >= SHADOW_PALE) & (mx - mn <= SHADOW_SPREAD)
    r = max(1, round(SHADOW_OPEN * rgb.shape[0]))
    core = ndi.binary_opening(cand, iterations=r)
    out = np.zeros(solid.shape, bool)
    lab, n = ndi.label(core)
    if n == 0:
        return out
    # Paper right beside it: an outline is at least three pixels thick, so a pale panel inside one is never this near.
    near = ndi.binary_dilation(~solid, iterations=2)
    rows = np.nonzero(solid.any(axis=1))[0]
    mid, total = (rows[0] + rows[-1]) / 2, solid.sum()
    for i, sl in enumerate(ndi.find_objects(lab), start=1):
        pad = tuple(slice(max(0, q.start - r - 2), q.stop + r + 2) for q in sl)
        m = ndi.binary_dilation(lab[pad] == i, iterations=r + 1) & cand[pad]  # with the rim the opening shaved
        if m.sum() < SHADOW_MIN * total:
            continue
        rim = m & ~ndi.binary_erosion(m)
        cy = pad[0].start + np.nonzero(m)[0].mean()
        if near[pad][rim].mean() >= SHADOW_TOUCH and mn[pad][m].std() <= SHADOW_FLAT and cy > mid:
            out[pad] |= m
    if out.any():
        out |= slivers(rgb, solid, out, mid)
    return out


def slivers(rgb, solid, shade, mid):
    """What is left of a shadow the toy cuts off from it (a strip beside a rocker, with its soft edge): the
    pixels below the middle whose colour is a blend of the shadow's own and white, in pieces at least five
    pixels thick (the pale edge of a navy outline is the same blend, but thinner) touching the paper or the
    shadow."""
    tone = np.median(rgb[shade].astype(float), axis=0)
    p = rgb.astype(float)
    t = ((p - tone) / np.maximum(255.0 - tone, 1.0)).mean(axis=2)
    off = np.abs(p - (tone + t[..., None] * (255.0 - tone))).max(axis=2)
    blend = solid & ~shade & (off <= SLIVER_OFF) & (t >= -SLIVER_DARK) & (t <= 1)
    blend[: int(mid)] = False
    core = ndi.binary_opening(blend, iterations=2)
    lab, n = ndi.label(core, EIGHT)
    if n == 0:
        return core
    touch = np.unique(lab[ndi.binary_dilation(~solid | shade, iterations=3) & core])
    return ndi.binary_dilation(np.isin(lab, touch[touch > 0]), iterations=3) & blend


def loose(solid, keep, keep_all):
    """Detached pieces to drop (thin strokes and tiny marks), as a mask, and [(x, y, px)] of each dropped.
    `keep` are pixel points naming pieces to keep; `keep_all` keeps every one."""
    lab, n = ndi.label(solid, EIGHT)
    drop = np.zeros(solid.shape, bool)
    if n <= 1:
        return drop, []
    idx = np.arange(1, n + 1)
    area = ndi.sum(solid, lab, idx)
    thick = ndi.maximum(ndi.distance_transform_edt(solid), lab, idx)
    h = solid.shape[0]
    main = area.max()
    gone = []
    for i in idx:
        a = area[i - 1]
        if a == main or a > LOOSE_MAX * main or keep_all:
            continue
        if thick[i - 1] > THIN * h and a >= TINY * main:
            continue
        ys, xs = np.nonzero(lab == i)
        if any(np.min((xs - x) ** 2 + (ys - y) ** 2) <= (REACH * h) ** 2 for x, y in keep):
            continue
        drop |= lab == i
        gone.append((float(xs.mean()), float(ys.mean()), int(a)))
    return drop, gone


def cutout(rgb, pic, fx, like=None, to_px=None):
    """The mask of what is kept of one painting, the (opened, kept) enclosed patches (frame a's are passed
    as `like` to the frames that follow it), and a report: {"shadow": px, "loose": [(x, y, px)]} in raw
    pixels. `fx` is the fixes block for this picture; `to_px(x, y)` maps its shares to raw pixels (None on
    the first pass, when the finished picture's box is not known yet: named points are then left out)."""
    st = kit.states()
    seeds = {"open": [], "keep": [], "area": []}
    if to_px is not None:
        for kind in ("open", "keep"):
            seeds[kind] = [to_px(x, y) for x, y in named(fx, kind, pic)]
        seeds["area"] = [(*to_px(x0, y0), *to_px(x1, y1)) for x0, y0, x1, y1 in named(fx, "area", pic)]
    solid, found = st.matte(rgb, like, seeds)
    extra = paper_points(rgb, found[1])
    if extra:
        seeds["open"] = extra + seeds["open"]  # a named "keep" still wins: it is applied after "open"
        solid, found = st.matte(rgb, like, seeds)
    report = {"shadow": 0, "loose": []}
    if fx.get("shadow", True):
        shade = shadows(rgb, solid)
        report["shadow"] = int(shade.sum())
        solid &= ~shade
    keep = [to_px(x, y) for x, y in named(fx, "loose", pic)] if to_px is not None else []
    drop, report["loose"] = loose(solid, keep, fx.get("loose") is True)
    return solid & ~drop, found, report


def rgba(rgb, solid):
    """The painting as RGBA with no white fringe (the states cutter's `unmix`)."""
    return kit.states().unmix(rgb, solid)
