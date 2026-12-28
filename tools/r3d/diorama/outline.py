"""A mask's outline as a few straight-sided loops (outer edges only; holes stay clear in the picture)."""
import numpy as np
from scipy import ndimage as nd

SLACK = 2.2


def _walk(m):
    """The boundary of a filled shape as grid corners, in order."""
    m = np.pad(m, 1)
    nxt = {}
    h, w = m.shape
    for y, x in zip(*np.nonzero(m)):
        if not m[y - 1, x]:
            nxt.setdefault((x, y), []).append((x + 1, y))
        if not m[y, x + 1]:
            nxt.setdefault((x + 1, y), []).append((x + 1, y + 1))
        if not m[y + 1, x]:
            nxt.setdefault((x + 1, y + 1), []).append((x, y + 1))
        if not m[y, x - 1]:
            nxt.setdefault((x, y + 1), []).append((x, y))
    loops = []
    while nxt:
        at = start = next(iter(nxt))
        loop = []
        while True:
            outs = nxt[at]
            to = outs.pop()
            if not outs:
                del nxt[at]
            loop.append((at[0] - 1, at[1] - 1))
            at = to
            if at == start:
                break
        loops.append(loop)
    return max(loops, key=len)


def _thin(p, slack):
    """Douglas-Peucker."""
    if len(p) < 3:
        return p
    a, b = np.array(p[0], float), np.array(p[-1], float)
    q = np.array(p[1:-1], float)
    d = b - a
    n = np.hypot(*d)
    far = np.abs(d[0] * (q[:, 1] - a[1]) - d[1] * (q[:, 0] - a[0])) / n if n else np.hypot(*(q - a).T)
    i = int(np.argmax(far))
    if far[i] <= slack:
        return [p[0], p[-1]]
    return _thin(p[:i + 2], slack)[:-1] + _thin(p[i + 1:], slack)


def trace(mask, box, grow):
    """Every separate piece's outline, in atlas px, `grow` px outside the paint."""
    m = nd.binary_closing(np.pad(mask, 12), iterations=3)
    m = nd.binary_fill_holes(m)
    if grow:
        m = nd.binary_dilation(m, iterations=grow)
    m = m[12:-12, 12:-12]
    lab, n = nd.label(m)
    out = []
    for i in range(1, n + 1):
        one = lab == i
        if one.sum() < 80:
            continue
        loop = _walk(one)
        half = len(loop) // 2
        thin = _thin(loop[:half + 1], SLACK)[:-1] + _thin(loop[half:] + loop[:1], SLACK)[:-1]
        out.append([(int(x + box[0]), int(y + box[1])) for x, y in thin])
    return out
