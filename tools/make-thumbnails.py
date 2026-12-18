#!/usr/bin/env python3
"""Compose candidate Poki thumbnails from existing art (no text).

Run from the repo root: python3 tools/make-thumbnails.py
Writes thumbnails/candidates/*.png. Squares are 1024 px (Poki wants 628+).
"""
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

S = Path("public/sprites")
OUT = Path("thumbnails/candidates")
random.seed(7)


def load(p):
    return Image.open(S / p).convert("RGBA")


def fit_height(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


def cover(im, w, h):
    sc = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def warm(im, amount=0.35):
    """Blend toward a sunset gold so nothing sits near Poki's mint teal."""
    tint = Image.new("RGBA", im.size, (255, 170, 90, 255))
    return Image.blend(ImageEnhance.Color(im).enhance(1.25), tint, amount)


def shadow(canvas, im, xy, blur=14, alpha=110):
    sh = Image.new("RGBA", im.size, (31, 33, 56, 0))
    sh.putalpha(im.getchannel("A").point(lambda a: a * alpha // 255))
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    layer.alpha_composite(sh, (xy[0] + 10, xy[1] + 14))
    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def paste(canvas, im, xy, shade=True):
    if shade:
        shadow(canvas, im, xy)
    canvas.alpha_composite(im, xy)


def arc(canvas, pts, width):
    """A thick tapering water arc: blue body, light rim, white core."""
    d = ImageDraw.Draw(canvas)
    n = len(pts)
    layers = ((0, 0, (31, 33, 56, 255)), (6, 0, (77, 179, 229, 255)),
              (0, 0.55, (170, 225, 250, 255)), (0, 0.22, (255, 255, 255, 255)))
    for sub, frac, col in layers:
        for i, (x, y) in enumerate(pts):
            r = width * (0.55 + 0.45 * math.sin(math.pi * min(1, i / (n * 0.9))))
            rr = r * frac if frac else r - sub
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col)


def bezier(p0, p1, p2, n=90):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1])
            for t in (i / (n - 1) for i in range(n))]


def coins(canvas, n, box, size=(60, 110)):
    c = load("ui/coin/coin.webp")
    for _ in range(n):
        s = random.randint(*size)
        im = c.resize((s, s), Image.LANCZOS).rotate(random.randint(-40, 40), expand=True)
        canvas.alpha_composite(im, (random.randint(box[0], box[2]), random.randint(box[1], box[3])))


def sunburst(size, centre):
    im = Image.new("RGBA", size, (255, 201, 60, 255))
    d = ImageDraw.Draw(im)
    for i in range(24):
        a0, a1 = i * math.pi / 12, (i + 0.5) * math.pi / 12
        pts = [centre] + [(centre[0] + 3000 * math.cos(a), centre[1] + 3000 * math.sin(a)) for a in (a0, a1)]
        d.polygon(pts, fill=(255, 150, 70, 255))
    return im


def sketch_edge(canvas, x0):
    """Grey pencil fade on the far edge: the colour is being brought back."""
    g = ImageEnhance.Color(canvas.crop((x0, 0, canvas.width, canvas.height))).enhance(0.0)
    mask = Image.linear_gradient("L").rotate(90).resize(g.size)
    canvas.paste(g, (x0, 0), mask.point(lambda v: 255 - v))


def a_splash():
    """Granny blasting the Garden's frog and a second bandleader, coins bursting."""
    W = 1024
    base = warm(cover(load("worlds/garden_bg.webp"), W, W), 0.3)
    base.alpha_composite(Image.new("RGBA", (W, W), (255, 120, 150, 40)))
    granny = fit_height(load("grannies/classic/front.webp"), 760)
    paste(base, granny, (30, W - 760 - 10))
    frog = fit_height(load("bandleaders/garden.webp"), 380)
    paste(base, frog, (620, 560))
    other = fit_height(load("bandleaders/kitchen.webp"), 300)
    paste(base, other, (850, 300))
    arc(base, bezier((330, 560), (560, 90), (700, 600)), 30)
    coins(base, 14, (560, 150, 940, 520))
    return base.convert("RGB")


def b_bus():
    """The painted tour bus, big, on a sunburst with a heap of coins."""
    W = 1024
    base = sunburst((W, W), (W // 2, W // 2))
    bus = fit_height(load("bus/bus_body.webp"), 760)
    bus = bus.resize((min(bus.width, 980), round(bus.height * min(1, 980 / bus.width))), Image.LANCZOS)
    paste(base, bus, ((W - bus.width) // 2, 150))
    heap = fit_height(load("ui/coin/coin_heap.webp"), 330)
    paste(base, heap, (W - heap.width - 30, W - heap.height - 20))
    coins(base, 16, (20, 20, 960, 330), (50, 100))
    stack = fit_height(load("ui/coin/coin_stack.webp"), 200)
    paste(base, stack, (40, W - 230))
    return base.convert("RGB")


def c_map():
    """Top-down: the bus on the painted map, a golden coin ring around it."""
    W = 1024
    m = load("map/map_0.webp")
    base = cover(m.crop((0, m.height // 3, m.width, m.height // 3 + m.width)), W, W)
    base = warm(base, 0.2)
    bus = fit_height(load("bus/bus_top.webp"), 520).rotate(-25, expand=True, resample=Image.BICUBIC)
    paste(base, bus, ((W - bus.width) // 2, (W - bus.height) // 2))
    c = load("ui/coin/coin.webp")
    for i in range(10):
        a = i * math.tau / 10
        s = 110
        im = c.resize((s, s), Image.LANCZOS)
        base.alpha_composite(im, (round(W / 2 + 400 * math.cos(a) - s / 2), round(W / 2 + 400 * math.sin(a) - s / 2)))
    return base.convert("RGB")


def wide():
    """1280x720: the big blaster in barrel view over the Garden, coin and bandleader."""
    w, h = 1280, 720
    base = warm(cover(load("worlds/garden_bg.webp"), w, h), 0.25)
    rig = fit_height(load("rig/shark_soaker.webp"), 660)
    paste(base, rig, (60, h - 660 + 40))
    frog = fit_height(load("bandleaders/garden.webp"), 330)
    paste(base, frog, (860, 300))
    cage = fit_height(load("ui/cage.webp"), 300)
    paste(base, cage, (1040, 360))
    arc(base, bezier((330, 480), (640, 60), (900, 420)), 28)
    coins(base, 12, (560, 60, 1180, 330), (50, 90))
    return base.convert("RGB")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in (("A-splash-square", a_splash), ("B-bus-coins-square", b_bus),
                     ("C-map-bus-square", c_map), ("D-wide-1280x720", wide)):
        fn().save(OUT / f"{name}.png", optimize=True)
        print("wrote", name)
