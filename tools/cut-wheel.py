"""Cuts the wheel-of-worlds pictures from the Flow downloads in _art_inbox/wheel/ (rim.jpg, hub.jpg,
bus.jpg, jet.jpg, peg.jpg, seg_frame.jpg, seg_gold.jpg, burst.jpg, backdrop.jpg; 2048 px, on white) into
public/sprites/wheel/*.webp. The wheel_glow picture is drawn here, not painted.

Every picture is edited, not copied: the white ground is flooded out from the border (and from the
centre for the rim and frames, whose middle is meant to be empty), the matte is shrunk 1 px so no white
fringe is left, the edge is feathered, the colours are graded (a little saturation and contrast), the
picture is cropped to its content and scaled to the shipped size. The backdrop is cropped to 9:16,
scaled to 1080x1920 and its saturation is capped at 30 percent.
Run from the project root: python3 tools/cut-wheel.py [name ...]"""
import os
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage

SRC = "_art_inbox/wheel"
OUT = "public/sprites/wheel"
WHITE_MIN = 232      # a ground pixel is at least this bright in every channel
WHITE_SPREAD = 16    # ...and its channels differ by at most this much
QUALITY = 80

# name: (source file, shipped size, also clear the centre, saturation, contrast, burst/soft edge)
SPECS = {
    "wheel_rim": ("rim.jpg", 1024, True, 1.06, 1.04),
    "wheel_hub": ("hub.jpg", 512, False, 1.06, 1.04),
    "wheel_pointer": ("bus.jpg", 512, False, 1.08, 1.04),
    "jet": ("jet.jpg", 512, False, 1.14, 1.06),
    "wheel_peg": ("peg.jpg", 128, False, 1.06, 1.04),
    "wheel_seg_frame": ("seg_frame.jpg", 512, True, 1.06, 1.04),
    "wheel_seg_gold": ("seg_gold.jpg", 512, True, 1.10, 1.06),
    "wheel_burst": ("burst.jpg", 768, False, 1.12, 1.02),
}


def ground_mask(rgb):
    """True where a pixel is plain white ground."""
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    return (mn >= WHITE_MIN) & ((mx - mn) <= WHITE_SPREAD)


def matte(rgb, clear_centre):
    """Alpha (0..255) from flooding the white ground in from the border, and from the centre if asked."""
    white = ground_mask(rgb)
    lab, _ = ndimage.label(white)
    h, w = white.shape
    ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    if clear_centre:
        c = lab[h // 2, w // 2]
        if c:
            ids.add(int(c))
    ground = np.isin(lab, list(ids))
    alpha = (~ground).astype(np.uint8) * 255
    # drop specks, fill pinholes, then shrink 1 px so the white fringe goes, and feather
    alpha = ndimage.binary_opening(alpha > 0, iterations=1)
    alpha = ndimage.binary_erosion(alpha, iterations=1)
    a = Image.fromarray(alpha.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.1))
    return a


GLOW = {"wheel_burst", "wheel_seg_gold"}  # pictures with a soft white-ish halo: alpha comes from how far from white
SOFT_RANGE = 50.0


def soft_matte(rgb, clear_centre):
    """Alpha from the distance to white (a glow fades out over any background); colours are un-whitened."""
    arr = rgb.astype(np.float32)
    a = np.clip((255.0 - arr.min(axis=2)) / SOFT_RANGE, 0, 1)
    if clear_centre:
        white = ground_mask(rgb)
        lab, _ = ndimage.label(white)
        h, w = white.shape
        c = lab[h // 2, w // 2]
        if c:
            a[lab == c] = 0
    a = ndimage.gaussian_filter(a, 1.0)
    a[a < 0.06] = 0
    if not clear_centre:
        # the burst's white-hot middle: solid warm cream, fading out into the rays
        h, w = a.shape
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.hypot(xx - w / 2, yy - h / 2) / (w / 2)
        core = np.clip((0.22 - r) / 0.12, 0, 1)
        a = np.maximum(a, core)
        arr = arr * (1 - core[..., None]) + np.array([255, 240, 185], np.float32) * core[..., None]
        a = a * np.clip((0.99 - r) / 0.04, 0, 1)
    safe = np.maximum(a, 0.04)[..., None]
    out = np.clip((arr - 255.0 * (1 - safe)) / safe, 0, 255).astype(np.uint8)
    return out, Image.fromarray((a * 255).astype(np.uint8))


INKED = {"jet"}  # pictures whose outer edge is re-inked, so no pale or ragged pixel is left on the outline
INK = np.array([52, 26, 30], np.float32)
INK_PX = 7


def reink(rgb, alpha):
    """Pulls the outermost pixels of a cut picture to the game's warm ink, fading inward over INK_PX."""
    inside = ndimage.distance_transform_edt(np.asarray(alpha) > 127)
    k = np.clip(1 - (inside - 2) / INK_PX, 0, 1)[..., None] * 0.9
    return (rgb.astype(np.float32) * (1 - k) + INK * k).astype(np.uint8)


def cut(name, src, size, clear_centre, sat, con):
    """Cuts one picture and returns the shipped RGBA image."""
    im = Image.open(os.path.join(SRC, src)).convert("RGB")
    if name in GLOW:
        out, a = soft_matte(np.asarray(im), clear_centre)
        im = Image.fromarray(out)
    else:
        a = matte(np.asarray(im), clear_centre)
        if name in INKED:
            im = Image.fromarray(reink(np.asarray(im), a))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(sat)).enhance(con)
    rgba = im.convert("RGBA")
    rgba.putalpha(a)
    box = a.point(lambda v: 255 if v > 24 else 0).getbbox()
    rgba = rgba.crop(box)
    w, h = rgba.size
    side = max(w, h)
    pad = int(side * 0.02)
    canvas = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
    canvas.paste(rgba, ((side - w) // 2 + pad, (side - h) // 2 + pad))
    return canvas.resize((size, size), Image.LANCZOS)


def make_glow(size=512):
    """A soft warm radial glow, drawn in code."""
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    r = np.hypot(xx - size / 2, yy - size / 2) / (size / 2)
    a = np.clip(1 - r, 0, 1) ** 2.2
    img = np.zeros((size, size, 4), np.uint8)
    img[..., 0] = 255
    img[..., 1] = (200 + 40 * (1 - r).clip(0, 1)).astype(np.uint8)
    img[..., 2] = (90 + 120 * (1 - r).clip(0, 1) ** 2).astype(np.uint8)
    img[..., 3] = (a * 235).astype(np.uint8)
    return Image.fromarray(img)


def make_backdrop(src="backdrop.jpg"):
    """Crops to 9:16, scales to 1080x1920 and caps saturation at 30 percent."""
    im = Image.open(os.path.join(SRC, src)).convert("RGB")
    w, h = im.size
    tw = int(round(h * 9 / 16))
    if tw <= w:
        x0 = (w - tw) // 2
        im = im.crop((x0, 0, x0 + tw, h))
    else:
        th = int(round(w * 16 / 9))
        y0 = (h - th) // 2
        im = im.crop((0, y0, w, y0 + th))
    im = im.resize((1080, 1920), Image.LANCZOS)
    hsv = np.asarray(im.convert("HSV")).copy()
    hsv[..., 1] = np.minimum(hsv[..., 1], int(255 * 0.30))
    return Image.fromarray(hsv, "HSV").convert("RGB")


def main():
    only = set(sys.argv[1:])
    os.makedirs(OUT, exist_ok=True)
    for name, spec in SPECS.items():
        if only and name not in only:
            continue
        if not os.path.exists(os.path.join(SRC, spec[0])):
            print("skip (no source)", name)
            continue
        cut(name, *spec).save(os.path.join(OUT, name + ".webp"), "WEBP", quality=QUALITY, method=6)
    if not only or "wheel_glow" in only:
        make_glow().save(os.path.join(OUT, "wheel_glow.webp"), "WEBP", quality=QUALITY, method=6)
    if (not only or "wheel_backdrop" in only) and os.path.exists(os.path.join(SRC, "backdrop.jpg")):
        make_backdrop().save(os.path.join(OUT, "wheel_backdrop.webp"), "WEBP", quality=76, method=6)
    for f in sorted(os.listdir(OUT)):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "KB")


if __name__ == "__main__":
    main()
