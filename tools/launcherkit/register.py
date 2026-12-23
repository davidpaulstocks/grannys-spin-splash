"""Registers a launcher's other rig pictures onto rig frame a, for cut.py (docs/LAUNCHER_PIPELINE.md, step 7).

Frames b and c (and the parts) are edits of frame a on the same canvas, but an edit may drift by some pixels
or come back a little bigger or smaller (an edit returned at another resolution of the same canvas is first
resampled to a's size, by matting.working). Each is moved onto a by matching their ink (the dark outlines):
a scale from 0.94 to 1.06 (coarse at half size, then in quarter-percent steps) and, at each scale, the shift
whose ink both pictures share, over all the ink either has inside the moved picture's footprint, is highest
(FFT correlations, so any shift is found, and an arm alone finds the arm, not the densest part of a frame).
The parts that do not move (hands, body, base) carry most of the ink, so they decide. For a whole frame the
states cutter's `slide` then checks the shift on the hands and may nudge it by up to two pixels. No rotation.
Not run on its own.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

import kit

INK = 120  # a pixel whose darkest channel is under this is ink
COARSE = np.arange(0.94, 1.0601, 0.01)
FINE = 0.0025  # the fine search's step, over one coarse step either side
NUDGE = 2  # `slide` may move a whole frame this many px more; a bigger disagreement is reported
LOW = 0.35  # under this match (ink both share over ink either has), the pictures hardly match: reported


def ink(rgb):
    """The ink of a picture as a 0/1 float map."""
    return (rgb.min(axis=2) < INK).astype(np.float32)


def footprint(rgb):
    """Where a picture has anything painted (not paper), a little grown, as a 0/1 float map."""
    return ndi.binary_dilation(rgb.min(axis=2) < kit.states().WHITE, iterations=3).astype(np.float32)


def best_shift(ia, b):
    """The shift (dx, dy) that best lays picture `b`'s ink on the ink map `ia`, and how well: the ink both
    share over all the ink either has inside b's footprint. An arm alone matched against a whole frame
    then finds the arm, not the place where the frame is densest."""
    h, w = ia.shape
    size = (2 * h, 2 * w)
    fa = np.fft.rfft2(ia, s=size)
    ib = ink(b)
    both = np.fft.irfft2(fa * np.conj(np.fft.rfft2(ib, s=size)), s=size)
    under = np.fft.irfft2(fa * np.conj(np.fft.rfft2(footprint(b), s=size)), s=size)
    score = both / np.maximum(ib.sum() + under - both, 1.0)
    y, x = np.unravel_index(int(np.argmax(score)), score.shape)
    dy = int(y if y < h else y - 2 * h)
    dx = int(x if x < w else x - 2 * w)
    return dx, dy, float(score[y, x])


def scaled(rgb, s, shape):
    """`rgb` scaled by `s` about its middle, on a white canvas of `shape`."""
    if abs(s - 1) < 1e-9 and rgb.shape[:2] == tuple(shape[:2]):
        return rgb
    im = Image.fromarray(rgb)
    big = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BICUBIC)
    out = Image.new("RGB", (shape[1], shape[0]), (255, 255, 255))
    out.paste(big, ((shape[1] - big.width) // 2, (shape[0] - big.height) // 2))
    return np.asarray(out)


def search(a, b, scales):
    """The best (match, s, dx, dy) over `scales`."""
    ia = ink(a)
    best = None
    for s in scales:
        dx, dy, score = best_shift(ia, scaled(b, s, a.shape))
        if best is None or score > best[0]:
            best = (score, float(s), dx, dy)
    return best


def register(a, b, whole=True, forced=None):
    """`b` moved onto `a`'s canvas. Returns (moved RGB, (scale, dx, dy), overlap, note). `whole` says b is a
    whole frame (its hands can be checked with `slide`); `forced` = [dx, dy, scale] from fixes.json skips the
    search."""
    st = kit.states()
    shape = a.shape[:2]
    if forced:
        s = float(forced[2]) if len(forced) > 2 else 1.0
        dx, dy = int(forced[0]), int(forced[1])
        return st.fit(scaled(b, s, shape), shape, dx, dy), (s, dx, dy), None, "set by fixes.json"
    _, s, _, _ = search(a[::2, ::2], b[::2, ::2], COARSE)
    overlap, s, dx, dy = search(a, b, np.arange(s - 0.01, s + 0.01 + FINE / 2, FINE))
    moved = st.fit(scaled(b, s, shape), shape, dx, dy)
    notes = []
    if whole:
        ndx, ndy = st.slide(a, moved)
        if max(abs(ndx), abs(ndy)) <= NUDGE:
            moved = st.fit(moved, shape, ndx, ndy)
            dx, dy = dx + ndx, dy + ndy
        else:
            notes.append(f"the hands say {ndx:+d}, {ndy:+d} px more: look at the difference picture")
    if overlap < LOW:
        notes.append(f"only {overlap:.0%} of the ink matches: is it an edit of the same picture?")
    return moved, (round(s, 4), dx, dy), round(overlap, 3), "; ".join(notes)
