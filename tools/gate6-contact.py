"""Builds reports/gate6-contact.jpg: the six gate launchers (docs/GATE6_REVIEW.md) in every view, on dark and on mid-grey,
and beside the six launchers of today's slingshot set for comparison. Run from the repo root after the cutters."""
from PIL import Image, ImageDraw, ImageFont

IDS = ["shark_soaker", "bubble_blitz", "squirter", "slime_slinger", "rocking_chair_flinger", "paper_plane_launcher"]
OLD = ["shark_soaker", "bubble_blitz", "squirter", "slime_slinger", "splashjr", "paper_plane_launcher"]
NEW = "public/sprites/launchers"
LIVE = "public/sprites/rig/launchers"
DARK, GREY = (28, 30, 48), (128, 128, 128)
COL = 420  # one launcher's column
try:
    FONT = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 26)
    SMALL = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 20)
except OSError:
    FONT = SMALL = ImageFont.load_default()


def fit(im, w, h):
    im = im.copy()
    im.thumbnail((w, h), Image.LANCZOS)
    return im


def band(ground, label, rows):
    """One band: a row of cards, a row of three rig frames per launcher, a row of projectiles."""
    H = 60 + 400 + 250 + 130
    img = Image.new("RGB", (COL * 6, H), ground)
    d = ImageDraw.Draw(img)
    d.text((16, 14), label, fill=(240, 240, 240), font=FONT)
    for i, n in enumerate(IDS):
        x0 = i * COL
        card = fit(Image.open(f"{NEW}/{n}/card.webp").convert("RGBA"), COL - 30, 380)
        img.paste(card, (x0 + (COL - card.width) // 2, 60 + 390 - card.height), card)
        for j, s in enumerate("abc"):
            f = fit(Image.open(f"{NEW}/rig/{n}_{s}.webp").convert("RGBA"), COL // 3 - 8, 240)
            img.paste(f, (x0 + j * (COL // 3) + (COL // 3 - f.width) // 2, 460 + 240 - f.height), f)
        p = fit(Image.open(f"{NEW}/ammo/{n}.webp").convert("RGBA"), 150, 110)
        img.paste(p, (x0 + (COL - p.width) // 2, 715 + (110 - p.height) // 2), p)
        d.text((x0 + 12, H - 30), n, fill=(220, 220, 220), font=SMALL)
    return img


def compare():
    """Today's slingshot launcher (rest frame) above the new rest frame, same height, on grey."""
    H = 60 + 2 * 300 + 40
    img = Image.new("RGB", (COL * 6, H), GREY)
    d = ImageDraw.Draw(img)
    d.text((16, 14), "Today's slingshot set (top) against the new rig rest frames (bottom), same height", fill=(255, 255, 255), font=FONT)
    for i, (o, n) in enumerate(zip(OLD, IDS)):
        x0 = i * COL
        a = fit(Image.open(f"{LIVE}/{o}_a.webp").convert("RGBA"), COL - 40, 280)
        b = fit(Image.open(f"{NEW}/rig/{n}_a.webp").convert("RGBA"), COL - 40, 280)
        img.paste(a, (x0 + (COL - a.width) // 2, 60 + 290 - a.height), a)
        img.paste(b, (x0 + (COL - b.width) // 2, 360 + 290 - b.height), b)
        d.text((x0 + 12, H - 34), f"{o}  /  {n}" if o != n else n, fill=(255, 255, 255), font=SMALL)
    return img


bands = [band(DARK, "Gate six on dark: card (collectible) / rig frames a rest, b drawn, c released / projectile", None),
         band(GREY, "Gate six on mid-grey", None), compare()]
out = Image.new("RGB", (COL * 6, sum(b.height for b in bands)), (0, 0, 0))
y = 0
for b in bands:
    out.paste(b, (0, y))
    y += b.height
out.save("reports/gate6-contact.jpg", quality=86)
print(out.size)
