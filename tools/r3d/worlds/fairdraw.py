"""Little drawing helpers for the Funfair's paper-theatre pieces (hand-written; no AI, no scan, no download).

Everything is drawn four times as large as it ends up and brought down with a smooth filter, so edges are clean.
The look is the painted storybook's: flat fills, one warm light edge on the upper left, a cool shade on the
lower right, a deep plum ink line, and a slight hand-washed mottle over the colour.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 4
INK = (47, 28, 56)
# The tent's own colours (the painted big top's): rose, cream, sky blue, gold, red, wood.
ROSE = (240, 143, 168)
ROSE_D = (214, 104, 138)
CREAM = (252, 238, 206)
CREAM_D = (232, 210, 172)
SKY = (116, 178, 222)
SKY_D = (84, 142, 196)
GOLD = (250, 196, 72)
GOLD_D = (214, 150, 46)
RED = (222, 66, 74)
RED_D = (178, 44, 62)
WOOD = (196, 138, 86)
WOOD_D = (150, 98, 62)
MINT = (126, 214, 176)


def canvas(w, h):
    return Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))


def done(im, w, h):
    return im.resize((w, h), Image.LANCZOS)


def s(pts):
    return [(x * SS, y * SS) for x, y in pts]


def poly(im, pts, fill, ink=2.4, outline=True):
    d = ImageDraw.Draw(im)
    d.polygon(s(pts), fill=fill + (255,))
    if outline and ink:
        d.line(s(list(pts) + [pts[0]]), fill=INK + (255,), width=int(ink * SS), joint='curve')


def ellipse(im, box, fill, ink=2.4):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = [v * SS for v in box]
    if ink:
        d.ellipse((x0 - ink * SS, y0 - ink * SS, x1 + ink * SS, y1 + ink * SS), fill=INK + (255,))
    d.ellipse((x0, y0, x1, y1), fill=fill + (255,))


def rrect(im, box, r, fill, ink=2.4):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = [v * SS for v in box]
    if ink:
        o = ink * SS
        d.rounded_rectangle((x0 - o, y0 - o, x1 + o, y1 + o), r * SS + o, fill=INK + (255,))
    d.rounded_rectangle((x0, y0, x1, y1), r * SS, fill=fill + (255,))


def line(im, pts, fill, width, ink=0):
    d = ImageDraw.Draw(im)
    if ink:
        d.line(s(pts), fill=INK + (255,), width=int((width + ink * 2) * SS), joint='curve')
    d.line(s(pts), fill=fill + (255,), width=int(width * SS), joint='curve')


def arc(im, box, a0, a1, fill, width):
    d = ImageDraw.Draw(im)
    d.arc([v * SS for v in box], a0, a1, fill=fill + (255,), width=int(width * SS))


def wash(im, seed=1, amount=0.06, scale=14):
    """A mottle over the colour (low-frequency noise), only where there is paint."""
    rng = np.random.default_rng(seed)
    a = np.array(im).astype(float)
    h, w = a.shape[:2]
    n = rng.normal(0, 1, (h // (scale * SS) + 3, w // (scale * SS) + 3))
    n = np.array(Image.fromarray(((n - n.min()) / (n.max() - n.min()) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(float) / 255 - .5
    a[..., :3] *= (1 + n[..., None] * amount * 2)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def lit(im, strength=0.35, shade=0.3):
    """Light on the upper left edge, shade on the lower right and at the foot: a thick card, not a sticker."""
    from scipy import ndimage as nd
    a = np.array(im).astype(float)
    al = a[..., 3] / 255
    k = SS

    def inner(dx, dy, soft):
        moved = nd.shift(al, (dy * k, dx * k), order=1, cval=0)
        return nd.gaussian_filter(np.clip(al - moved, 0, 1), soft * k) * al
    hi = np.clip(inner(4, 5, 1.2), 0, 1)[..., None]
    lo = np.clip(inner(-7, -9, 3.5), 0, 1)[..., None]
    rgb = a[..., :3]
    rgb = rgb * (1 - lo * shade * np.array([1, 1.04, .7]))
    rgb = rgb + (np.array([255, 246, 214]) - rgb) * hi * strength
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def finish(im, w, h, seed=1, edge=True):
    im = wash(im, seed)
    if edge:
        im = lit(im)
    return done(im, w, h)


def bulb(im, x, y, r=4.2, colour=(255, 232, 150)):
    ellipse(im, (x - r - 3, y - r - 3, x + r + 3, y + r + 3), (255, 226, 140), ink=0)
    ellipse(im, (x - r, y - r, x + r, y + r), colour, ink=1.4)


def star(im, cx, cy, r, fill, ink=1.8, points=5, inner=0.45, turn=-90):
    pts = []
    for i in range(points * 2):
        rr = r if i % 2 == 0 else r * inner
        a = math.radians(turn + i * 180 / points)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    poly(im, pts, fill, ink)
