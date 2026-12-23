"""The measurements the game needs, read from a launcher's cut rig frames (their alpha), for record.py.
Every value is a share (0 to 1) of the common rig canvas; fixes.json overrides any of them.
  top    room above the rest frame's own top
  ties   where a band is tied in frames a, b and c, [leftX, leftY, rightX, rightY]: the two prong or limb
         tips (tools/cut-launcher-states.py's `find_forks`); only for a band engine (sling, wrist, crossbow,
         ballista), None for the others
  seat   where the shot sits at rest, [x, y]: for a band engine the midpoint of frame a's ties lowered by a
         fifth of their distance; for the others the top middle of the cup, nozzle or muzzle, the topmost
         solid part near the centre line (the states cutter's `top_tie`)
Not run on its own.
"""
import numpy as np

import kit

SOLID = 128  # alpha above this is the picture
CENTRE = 0.3  # a cup, nozzle or muzzle is looked for within this share of the width either side of the middle
LOWER = 0.2  # a band's shot sits this share of the ties' distance below their midpoint


def clamp(v):
    """A share kept between 0 and 1, rounded for the record."""
    return round(min(1.0, max(0.0, float(v))), 3)


def rows_of(alpha):
    """The first and one past the last row that holds solid picture."""
    ys = np.nonzero((alpha > SOLID).any(axis=1))[0]
    return int(ys[0]), int(ys[-1]) + 1


def top_of(alpha_a):
    """The room above the rest frame's own top, as a share of the canvas's height."""
    return clamp(rows_of(alpha_a)[0] / alpha_a.shape[0])


def ties_of(alphas, fx):
    """The band's ties in each frame given (a first). A tip that jumps across the picture from frame a's is a
    misreading, and frame a's is used. fixes.json "ties": one list for every frame, or {"a": [...], ...}."""
    st = kit.states()
    named = fx.get("ties")
    frames = kit.FRAMES[: len(alphas)]
    if isinstance(named, list):
        found = [list(named) for _ in frames]
    elif isinstance(named, dict):
        found = [list(named.get(f, named["a"])) for f in frames]
    else:
        top, bottom = rows_of(alphas[0])
        found = [st.find_forks(al, top, bottom - top) for al in alphas]
        for f in found[1:]:
            for i in (0, 2):
                if abs(f[i] - found[0][i]) > st.TIP_JUMP:
                    f[i], f[i + 1] = found[0][i], found[0][i + 1]
    return [[clamp(v) for v in f] for f in found]


def seat_of(alpha_a, ties_a, fx):
    """Where the shot sits at rest (see the module's docstring); fixes.json "seat": [x, y] overrides it."""
    if fx.get("seat"):
        return [clamp(v) for v in fx["seat"]]
    h, w = alpha_a.shape
    if ties_a is not None:
        lx, ly, rx, ry = ties_a
        d = np.hypot((rx - lx) * w, (ry - ly) * h)
        return [clamp((lx + rx) / 2), clamp((ly + ry) / 2 + LOWER * d / h)]
    middle = alpha_a.copy()
    middle[:, : int(w * (0.5 - CENTRE))] = 0
    middle[:, int(np.ceil(w * (0.5 + CENTRE))) :] = 0
    left, y, right, _ = kit.states().top_tie(middle)
    return [clamp((left + right) / 2), clamp(y)]
