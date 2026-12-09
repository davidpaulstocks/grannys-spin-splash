#!/usr/bin/env python3
"""Makes the loading-screen backdrops: public/loading/loading_wide.webp (1680x720, 21:9, covered on any screen) and loading_tall.webp (900x1600).

Reads the 2K pictures in _art_inbox/loading/ (loading-wide.jpg, loading-tall.jpg; not in git), scales each to
its size and lowers the WebP quality until the file is at most MAX_KB. Usage: npm run loading
"""

import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_KB = 240
JOBS = (("loading-wide.jpg", "loading_wide.webp", (1680, 720)), ("loading-tall.jpg", "loading_tall.webp", (900, 1600)))


def main():
    out_dir = os.path.join(ROOT, "public", "loading")
    os.makedirs(out_dir, exist_ok=True)
    for src, dst, size in JOBS:
        im = Image.open(os.path.join(ROOT, "_art_inbox", "loading", src)).convert("RGB").resize(size, Image.LANCZOS)
        path = os.path.join(out_dir, dst)
        for quality in range(88, 20, -3):
            im.save(path, "WEBP", quality=quality, method=6)
            if os.path.getsize(path) <= MAX_KB * 1024:
                break
        print(f"{dst}: {size[0]}x{size[1]}, quality {quality}, {os.path.getsize(path) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
