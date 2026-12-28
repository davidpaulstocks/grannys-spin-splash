"""Cuts the owner's painted Garden (the tall painting's original) into the diorama's flats.

Usage: python3 tools/r3d/diorama/cut_garden.py <garden_bg_tall.jpg> public/r3d/diorama
Writes `atlas.webp` (every flat, light baked at its edges), `grass.webp` (the lawn's tile) and, beside
this file, `garden_cuts.json` (each flat's outline in atlas shares, for tools/r3d/models/garden_stage.py). Hand-written; no AI.

A flat's edge is found by flooding in from a rough polygon up to the painted ink line.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

from outline import trace

ATLAS = 1024
PAD = 6
CELL = 4

# Seen only over the fence, far off: no edge is ever seen on them.
BEHIND = ('sky', 'crown', 'bush', 'shrub')
# name: (scale in the atlas, rough polygon in the painting just outside the ink, options).
# `shut`: that side of the polygon cuts through the paint, so it is no way in. `metal`: only the can's own blues stay.
# `plain`: the line is drawn on the ink itself and is the edge.
PIECES = {
    'slat_a': (.54, [(359, 800), (366, 797), (456, 791), (461, 800), (465, 1000), (469, 1240), (474, 1604), (369, 1604), (366, 1240), (362, 1000)], {'plain': True}),
    'slat_b': (.54, [(700, 778), (706, 775), (806, 776), (811, 783), (809, 1000), (805, 1240), (805, 1604), (707, 1604), (709, 1240), (703, 1000)], {'plain': True}),
    'slat_c': (.54, [(821, 803), (826, 800), (926, 804), (932, 810), (931, 1000), (927, 1240), (923, 1604), (824, 1604), (825, 1240), (824, 1000)], {'plain': True}),
    'slat_d': (.54, [(1207, 808), (1210, 801), (1262, 753), (1280, 751), (1327, 799), (1326, 1000), (1317, 1240), (1314, 1470), (1206, 1470), (1206, 1240), (1208, 1000)], {'plain': True}),
    'tulips': (.8, [
              (182, 1381), (192, 1386), (203, 1379), (219, 1390), (222, 1417), (215, 1448), (209, 1468),
              (213, 1502), (217, 1545), (226, 1526), (232, 1514), (224, 1495), (230, 1460), (244, 1452),
              (253, 1441), (265, 1450), (279, 1446), (284, 1466), (296, 1471), (290, 1495), (273, 1514),
              (253, 1526), (244, 1549), (236, 1576), (263, 1558), (269, 1564), (288, 1536), (295, 1539),
              (284, 1572), (300, 1574), (290, 1595), (261, 1620), (280, 1624), (280, 1642), (248, 1659),
              (221, 1663), (211, 1659), (186, 1659), (159, 1626), (161, 1613), (176, 1611), (164, 1595),
              (168, 1591), (180, 1595), (178, 1549), (186, 1539), (199, 1549), (207, 1564), (190, 1464),
              (170, 1450), (157, 1425), (148, 1396), (163, 1386)], {}),
    'daisies': (.8, [
              (580, 1378), (600, 1398), (619, 1388), (632, 1404), (652, 1412), (651, 1427), (636, 1448),
              (627, 1452), (648, 1445), (665, 1452), (685, 1460), (688, 1475), (683, 1487), (690, 1497),
              (685, 1510), (671, 1520), (650, 1526), (636, 1557), (627, 1591), (644, 1572), (667, 1572),
              (666, 1591), (661, 1609), (688, 1609), (687, 1622), (665, 1636), (677, 1645), (650, 1665),
              (640, 1661), (634, 1647), (600, 1649), (580, 1662), (572, 1651), (555, 1661), (530, 1618),
              (528, 1593), (543, 1595), (549, 1591), (537, 1549), (543, 1545), (561, 1557), (580, 1580),
              (557, 1529), (545, 1510), (538, 1514), (538, 1529), (518, 1538), (501, 1529), (494, 1510),
              (482, 1493), (491, 1473), (493, 1456), (503, 1450), (522, 1452), (521, 1441), (534, 1423),
              (533, 1398), (549, 1381)], {}),
    'marigolds': (.8, [
              (1024, 1394), (1044, 1402), (1055, 1417), (1066, 1391), (1083, 1395), (1086, 1410), (1107, 1409),
              (1112, 1426), (1090, 1443), (1099, 1458), (1123, 1450), (1145, 1454), (1142, 1478), (1129, 1500),
              (1156, 1513), (1155, 1531), (1133, 1533), (1129, 1555), (1110, 1557), (1096, 1546), (1099, 1533),
              (1086, 1552), (1068, 1592), (1099, 1572), (1102, 1598), (1116, 1579), (1148, 1566), (1145, 1587),
              (1125, 1607), (1140, 1611), (1136, 1633), (1107, 1649), (1094, 1664), (1068, 1662), (1042, 1661),
              (1031, 1662), (1011, 1655), (980, 1631), (978, 1625), (988, 1622), (970, 1587), (969, 1559),
              (987, 1562), (1011, 1583), (1024, 1605), (1020, 1570), (1007, 1535), (1005, 1544), (985, 1546),
              (974, 1537), (976, 1522), (950, 1520), (949, 1502), (970, 1491), (965, 1474), (965, 1452),
              (978, 1450), (998, 1463), (992, 1447), (995, 1434), (1016, 1432), (1013, 1408)], {}),
    'can': (.85, [
              (1186, 1524), (1204, 1522), (1201, 1566), (1252, 1609), (1254, 1561), (1276, 1546), (1311, 1535),
              (1365, 1548), (1376, 1559), (1400, 1541), (1427, 1548), (1440, 1570), (1435, 1605), (1385, 1649),
              (1383, 1662), (1398, 1653), (1400, 1666), (1383, 1684), (1350, 1701), (1280, 1701), (1260, 1679),
              (1256, 1664), (1239, 1640), (1186, 1583), (1151, 1583), (1148, 1574), (1166, 1539)], {'metal': True, 'holes': [[(1385, 1580), (1392, 1566), (1408, 1558), (1418, 1566), (1420, 1588), (1410, 1612), (1390, 1628)]]}),
    'bush': (.75, [(1170, 330), (1535, 330), (1535, 747), (1170, 747)], {'shut': 'rb'}),
    'shrub': (.5, [(0, 611), (10, 611), (22, 589), (38, 629), (55, 639), (78, 644), (81, 618), (95, 598), (116, 612),
                    (130, 643), (148, 630), (165, 648), (172, 666), (187, 686), (202, 670), (218, 680), (224, 715), (250, 735),
                    (272, 760), (274, 786), (0, 786)], {'plain': True}),
    'crown': (.55, [(0, 0), (665, 0), (665, 200), (560, 330), (440, 460), (120, 640), (0, 640)], {'shut': 'lt', 'sky': True}),
    'blades': (.75, [(0, 2475), (1150, 2475), (1150, 2751), (0, 2751)], {'shut': 'lrb', 'lawn': (136, 180, 128)}),
}


def luma(rgb):
    return rgb[..., 0] * .3 + rgb[..., 1] * .59 + rgb[..., 2] * .11


def mask_of(size, poly):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return np.array(m) > 0


def biggest(m):
    lab, n = nd.label(m)
    return lab == 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1)))) if n else m


def wall_of(rgb, opt):
    """What stops the flood: the ink, or, where the paint has none, whatever is not the ground behind."""
    lum = luma(rgb)
    if opt.get('sky'):
        # Leaves and bark are warmer than any sky: blue is never their strongest colour.
        return nd.binary_closing((rgb[..., 2] < rgb[..., 1] - 14) | (lum < 150), iterations=2)
    if 'lawn' in opt:
        off = np.abs(nd.gaussian_filter(rgb, (1, 1, 0)) - np.array(opt['lawn'])).max(-1)
        return nd.binary_closing(off > 17, iterations=2)
    return lum < opt.get('lum', 118)


def silhouette(rgb, inside, opt):
    """Everything inside the rough line that cannot be reached from it without crossing the wall."""
    wall = wall_of(rgb, opt)
    edge = np.pad(~inside, 1, constant_values=True)
    for side in opt.get('shut', ''):
        i = {'l': (slice(None), 0), 'r': (slice(None), -1), 't': (0, slice(None)), 'b': (-1, slice(None))}[side]
        edge[i] = False
    # The rough line's own shut side is a few px in from the crop's.
    free = np.pad(~wall & inside, 1, constant_values=False)
    reach = nd.binary_propagation(nd.binary_dilation(edge) & free, mask=free)[1:-1, 1:-1]
    m = inside & ~reach
    for hole in opt.get('holes', ()):
        m &= ~mask_of(m.shape[::-1], hole)
    # Holes: what shows of the wood or the sky between stems, through a handle, under a branch.
    lab, n = nd.label(m & ~wall)
    if opt.get('sky'):
        lab, n = nd.label(m & (rgb[..., 2] > rgb[..., 1] - 6) & (luma(rgb) > 205))
    for i in range(1, n + 1):
        one = lab == i
        if one.sum() < (150 if 'shut' in opt else 30):
            continue
        r, g, b = np.median(rgb[one], axis=0)
        if opt.get('sky') or (opt.get('metal') and not b > g + 4) \
                or (not opt.get('metal') and 'shut' not in opt and r > g > b and (r - b) / r < .47 and b < 140 and r < 232):
            m &= ~one
    if 'shut' not in opt:
        # Ink that outlines nothing painted is a board's or a neighbour's: only what hugs the paint stays.
        fill = nd.binary_opening(m & (luma(rgb) > 88), iterations=1)
        m &= nd.binary_dilation(fill, iterations=9)
    m = nd.binary_opening(m, iterations=2)
    # A stem may be cut through where a leaf crosses it: every piece of a real size stays.
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.flatnonzero(sizes > 900))


def card(rgba, k):
    """Light on the upper left edge, shade on the lower right and at the foot: a thick card, not a sticker."""
    a = rgba[..., 3] / 255
    rgb = rgba[..., :3].astype(float)

    def inner(dx, dy, soft):
        moved = nd.shift(a, (dy * k, dx * k), order=1, cval=0)
        return nd.gaussian_filter(np.clip(a - moved, 0, 1), soft * k) * a
    lit = np.clip(inner(5, 6, 1.4), 0, 1)[..., None]
    dark = np.clip(inner(-9, -11, 4), 0, 1)[..., None]
    rgb = rgb * (1 - dark * .38 * np.array([1, 1.06, .62]))
    rgb = rgb + (np.array([255, 246, 214]) - rgb) * lit * .42
    out = rgba.copy()
    out[..., :3] = np.clip(rgb, 0, 255)
    return out


def bleed(rgba, n=10):
    """Colour run out under the clear edge, so a soft edge never shows a dark or white line."""
    solid = rgba[..., 3] > 128
    i = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    out = rgba.copy()
    out[..., :3] = rgba[i[0], i[1], :3]
    return out


def cut(src, name):
    scale, poly, opt = PIECES[name]
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    grow = opt.get('grow', 0 if 'shut' in opt or 'plain' in opt else 7)
    x0, y0 = max(0, min(xs) - grow), max(0, min(ys) - grow)
    x1, y1 = min(src.width, max(xs) + 1 + grow), max(ys) + 1 + grow
    im = src.crop((x0, y0, x1, y1))
    rgb = np.array(im).astype(float)
    inside = mask_of(im.size, [(x - x0, y - y0) for x, y in poly])
    if grow:
        inside = nd.binary_dilation(inside, iterations=grow)
    opt = {**opt, 'holes': [[(x - x0, y - y0) for x, y in h] for h in opt.get('holes', ())]}
    m = inside if 'plain' in opt else silhouette(rgb, inside, opt)
    a = nd.gaussian_filter(m.astype(float), .9)
    a = np.clip((a - .42) / .4, 0, 1)
    rgba = np.dstack([rgb, a * 255]).astype(np.uint8)
    box = Image.fromarray((a > 0).astype(np.uint8) * 255).getbbox()
    rgba = bleed(rgba)
    out = Image.fromarray(rgba).crop(box)
    if name == 'slat_d':
        out = foot(out, 140)
    out = out.resize((round(out.width * scale), round(out.height * scale)), Image.LANCZOS)
    return card(np.array(out), scale)


def foot(im, more):
    """The can stood before this slat's foot: its last clean stretch is turned over and goes on down."""
    tail = im.crop((0, im.height - more, im.width, im.height)).transpose(Image.FLIP_TOP_BOTTOM)
    out = Image.new('RGBA', (im.width, im.height + more))
    out.paste(im, (0, 0))
    out.paste(tail, (0, im.height))
    return out


def sky(src):
    """The open sky of the painting, the tree and bushes left out."""
    s = src.crop((700, 0, 1160, 700)).filter(ImageFilter.GaussianBlur(3))
    return s.resize((160, 243), Image.LANCZOS)


def grass(src, n=512):
    """The lawn's tile: two mown stripes of the painting's own greens, laid on in strokes, with a few daisies."""
    rng = np.random.default_rng(7)
    a = np.array(src.crop((500, 1760, 1000, 1960))).reshape(-1, 3).mean(0)
    light, dark = a * np.array([1.05, 1.045, .96]), a * np.array([.8, .875, .87])
    big = n * 2
    im = Image.new('RGB', (big, big), tuple(int(v) for v in light))
    d = ImageDraw.Draw(im)
    d.rectangle((big // 2, 0, big, big), fill=tuple(int(v) for v in dark))

    def wrap(draw):
        for ox in (-big, 0, big):
            for oy in (-big, 0, big):
                draw(ox, oy)
    for i in range(5200):
        x, y = rng.uniform(0, big, 2)
        base = light if (x + rng.normal(0, 9)) % big < big / 2 else dark
        up = 1 if x % big < big / 2 else -1
        c = tuple(int(v) for v in np.clip(base * rng.normal(1, .055) + rng.normal(0, 2, 3), 0, 255))
        l, w, lean = rng.uniform(14, 46), rng.uniform(3, 9), rng.normal(0, 5)
        wrap(lambda ox, oy: d.polygon([(x + ox - w / 2, y + oy), (x + ox + w / 2, y + oy), (x + ox + lean, y + oy - up * l)], fill=c))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    d = ImageDraw.Draw(im)
    ink = (62, 112, 92)
    for i in range(26):
        x, y = rng.uniform(0, big, 2)
        for q in (-1, 0, 1):
            l = rng.uniform(12, 24)
            wrap(lambda ox, oy: d.line([(x + ox + q * 5, y + oy), (x + ox + q * 10, y + oy - l)], fill=ink, width=3))
    for i in range(15):
        x, y = rng.uniform(0, big, 2)
        r = rng.uniform(5, 8)
        petal = [(255, 253, 244), (255, 253, 244), (255, 214, 226)][i % 3]

        def daisy(ox, oy):
            for k in range(6):
                t = k * np.pi / 3
                px, py = x + ox + np.cos(t) * r, y + oy + np.sin(t) * r
                d.ellipse((px - r * .62, py - r * .62, px + r * .62, py + r * .62), fill=petal)
            d.ellipse((x + ox - r * .5, y + oy - r * .5, x + ox + r * .5, y + oy + r * .5), fill=(250, 196, 66))
        wrap(daisy)
    return im.resize((n, n), Image.LANCZOS)


def room(taken, w, h):
    """The highest free place in the atlas for a block of w by h, now taken."""
    cw, ch = -(-w // CELL), -(-h // CELL)
    n = len(taken)
    for y in range(n - ch + 1):
        for x in range(n - cw + 1):
            if not taken[y:y + ch, x:x + cw].any():
                taken[y:y + ch, x:x + cw] = True
                return x * CELL, y * CELL
    raise SystemExit(f'no room in the atlas for {w} by {h}')


def main():
    src = Image.open(sys.argv[1]).convert('RGB')
    out = sys.argv[2]
    pics = {n: cut(src, n) for n in PIECES}
    pics['sky'] = np.dstack([np.array(sky(src)), np.full((243, 160), 255, np.uint8)])
    atlas = np.zeros((ATLAS, ATLAS, 4), np.uint8)
    taken = np.zeros((ATLAS // CELL, ATLAS // CELL), bool)
    cuts = {}
    for name in sorted(pics, key=lambda n: -pics[n].shape[0]):
        p = pics[name]
        h, w = p.shape[:2]
        x, y = room(taken, w + PAD * 2, h + PAD * 2)
        block = np.pad(p, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
        if name != 'sky':
            block[:PAD, :, 3] = block[-PAD:, :, 3] = 0
            block[:, :PAD, 3] = block[:, -PAD:, 3] = 0
        atlas[y:y + h + PAD * 2, x:x + w + PAD * 2] = block
        box = (x + PAD, y + PAD, w, h)
        cuts[name] = {'box': box, 'scale': 1 if name == 'sky' else PIECES[name][0], 'edges': [] if name in BEHIND else trace(p[..., 3] > 90, box, 0), 'loops': [] if name == 'sky' else trace(p[..., 3] > 90, box, 3)}
    Image.fromarray(bleed(atlas)).save(f'{out}/garden_atlas.webp', quality=82, alpha_quality=90, method=6, exact=True)
    grass(src).save(f'{out}/garden_grass.webp', quality=74, method=6)
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'garden_cuts.json'), 'w') as f:
        json.dump({'atlas': ATLAS, 'cuts': cuts}, f)
    print({k: (v['box'], [len(l) for l in v['loops']]) for k, v in cuts.items()})


main()
