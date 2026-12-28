"""The bits blasters share: grips, springs, wheels, jars, eyes, bows and shots, and how a ladder file is run.

A ladder file (`ladder/*.py`) is a row of `@launcher def <id>(m):` drawing over their paintings, ended by
`run()`. A part that works is drawn after `m.moving(kind, pivot)`; the kinds are in
src/r3d/launcher/moves.data.ts. The shot is drawn after `m.ammo()`, 100 px to its radius, nose up.
"""
import json

from common import *  # noqa: F401,F403
from common import Model, Vector, finish
from kit import *  # noqa: F401,F403

PAPER = '#fbf8ec'
WOOD, WOOD_DK, WOOD_LT = '#b9783a~wood', '#8a5426~wood', '#dba35c~wood'
LEATHER, ROPE = '#8b4f2c~leather', '#e2bd80'
RUBBER = '#3a3f58~rubber'
MINT, MINT_DK, MINT_LT = '#6fcf9f', '#3f9f78', '#aeeac2'
SILVER, SILVER_DK = '#d5dbe6~gold', '#97a1b8~gold'
CREAM, TEAL, TEAL_DK = '#f6ecd2', '#38b6b1', '#21817f'
PINK_DK, RED, RED_DK, SLATE = '#d85f8d', '#dd4650', '#ad303d', '#4a5170'
PURPLE, PURPLE_DK = '#8f6cc9', '#65479d'
GREEN, GREEN_DK, GREEN_LT = '#5fb548', '#3d8636', '#9bd968'
TAU = 2 * math.pi


class Kit(Model):
    # -- how it is held and how it works ---------------------------------------------------------
    def grip(self, way, left, right, girth):
        """Granny's hands: `way` as in src/r3d/launcher/hand.data.ts, the middle of what each closes on, and how thick that is (px)."""
        self.point('grip_l', *left)
        self.point('grip_r', *right)
        self.point('hold_' + way, self.muzzle[0] + girth, PIC_H)

    def cradle(self, y, girth, cx=None):
        cx = self.muzzle[0] if cx is None else cx
        self.grip('cradle', (cx - 1, y), (cx + 1, y), girth)

    def bars(self, y, out, girth, z=0.0):
        """Hands over side bars `out` px either side."""
        cx = self.muzzle[0]
        self.grip('bars', (cx - out, y, z), (cx + out, y, z), girth)

    def tied(self, lx, ly, rx=None, ry=None, z=0.0):
        rx = 2 * self.muzzle[0] - lx if rx is None else rx
        self.point('tie_l', lx, ly, z)
        self.point('tie_r', rx, ly if ry is None else ry, z)

    def moving(self, kind, x, y, z=0.0):
        """What is added next works, hung on this point. `kind`, or `kind_name` for a second one."""
        self.point('pv_' + kind, x, y, z)
        return self.part('mv_' + kind)

    # -- shapes ----------------------------------------------------------------------------------
    def both(self, draw):
        """Draws the same thing on either side: `draw(X, s)` with X(v) mirroring picture x about the middle."""
        cx = self.muzzle[0]
        for s in (-1, 1):
            draw(lambda v, s=s: cx + s * (cx - v) if s > 0 else v, s)

    def handles(self, y, x0, x1, r, colour, cap=GOLD, cz=0.0, bands=0, band=None):
        """A bar out to either side, from picture x `x1` (inner) to `x0` (outer), with a cap on its end."""
        cx, step = self.muzzle[0], (x1 - x0)
        rows = [(x1, 0), (x1, r), (x0 + r * 0.6, r * 1.06), (x0 + r * 0.6, 0)]
        self.side_lathe(y, rows, colour, 10, cz, mirror=cx)
        self.side_lathe(y, [(x0 + r * 0.7, 0), (x0 + r * 0.7, r * 1.2), (x0 + r * 0.2, r * 1.2), (x0, r * 0.7), (x0 - 1, 0)], cap, 10, cz, mirror=cx)
        for k in range(bands):
            x = x0 + r + (step - r * 1.6) * (k + 0.5) / bands
            self.side_lathe(y, [(x - 2.4, 0), (x - 2.4, r * 1.16), (x + 2.4, r * 1.16), (x + 2.4, 0)], band or cap, 10, cz, mirror=cx)

    def spring(self, cx, y0, y1, r, wire, turns, colour, cz=0.0, per=8, sides=5):
        n = turns * per
        self.tube([(cx + math.sin(TAU * i / per) * r, y0 + (y1 - y0) * i / n, cz + math.cos(TAU * i / per) * r, wire)
                   for i in range(n + 1)], colour, sides)

    def collar(self, cx, y0, y1, r, colour=GOLD, segs=16, cz=0.0, ribs=0.0, depth=1.0):
        h = y1 - y0
        return self.lathe(cx, [(y0, 0), (y0, r * 0.9), (y0 + h * 0.2, r), (y1 - h * 0.2, r), (y1, r * 0.9), (y1, 0)], colour, segs, cz, depth, ribs)

    def rod(self, a, b, r, colour, sides=8):
        self.tube([(*a, r), (*b, r)], colour, sides)

    def hoop(self, at, rx, ry, wire, colour, n=16, sides=6, tilt=0.0):
        """A ring facing the eye (`tilt` degrees turns its top away)."""
        t = math.radians(tilt)
        self.tube([(at[0] + math.sin(TAU * i / n) * rx, at[1] - math.cos(TAU * i / n) * ry * math.cos(t),
                    at[2] - math.cos(TAU * i / n) * ry * math.sin(t), wire) for i in range(n)], colour, sides, loop=True)

    def wheel(self, at, r, wide, tyre=RUBBER, hub=GOLD, spokes=0, segs=12):
        """A wheel seen edge-on (it rolls forward), a bright hub on each face."""
        x, y, z = at
        def ring(px, q):  # noqa: E306
            return [(px, y + math.cos(TAU * j / segs) * q, z + math.sin(TAU * j / segs) * q) for j in range(segs)]
        h = wide / 2
        self.rings([[(x - h, y, z)], ring(x - h, r * 0.6), ring(x - h, r * 0.86), ring(x - h * 0.6, r), ring(x + h * 0.6, r),
                    ring(x + h, r * 0.86), ring(x + h, r * 0.6), [(x + h, y, z)]], lambda i, j: hub if i in (0, 6) else tyre)
        for s in (-1, 1):
            self.ball((x + s * h, y, z), (wide * 0.22, r * 0.24, r * 0.24), hub, 6, 3)

    def disc_wheel(self, at, r, deep, tyre, hub, teeth=0):
        """A wheel, gear or button facing the eye."""
        x, y, z = at
        n = teeth * 4 if teeth else 16
        def ring(q, pz, gear=False):  # noqa: E306
            return [(x + math.sin(TAU * j / n) * q * (0.82 if gear and j % 4 > 1 else 1),
                     y - math.cos(TAU * j / n) * q * (0.82 if gear and j % 4 > 1 else 1), pz) for j in range(n)]
        t = bool(teeth)
        self.rings([[(x, y, z - deep)], ring(r, z - deep, t), ring(r, z - deep * 0.2, t), ring(r * 0.9, z, t), ring(r * 0.62, z),
                    ring(r * 0.55, z - deep * 0.25), [(x, y, z - deep * 0.25)]], lambda i, j: hub if i > 3 else tyre)
        self.ball((x, y, z - deep * 0.15), (r * 0.2, r * 0.2, deep * 0.4), tyre, 7, 4)

    def jar(self, cx, rows, full, liquid=WATER, liquid_dk=WATER_DK, glass=GLASS, segs=16, bubbles=(), cz=0.0, light=None):
        """A glass pot: `full` = the picture y its liquid stands at."""
        ys = [(a[0] + b[0]) / 2 for a, b in zip(rows, rows[1:])]
        first = min((i for i, y in enumerate(ys) if y > full), default=99)
        last = len(rows) - 1
        pot = self.lathe(cx, rows, lambda i, j: glass if i < first else liquid if i < (first + last) / 2 else liquid_dk, segs, cz)
        self.bubbles(pot, bubbles, light or mix(liquid, '#ffffff', 0.55), WHITE)
        return pot

    def shine(self, on, x, y, tall=16, wide=4, turn=6, colour=WHITE):
        """A painted glint on a turned solid."""
        self.ball(on.front(x, y, 1), (wide, tall, 2.6), colour, 6, 4, turn)

    def eye(self, at, r, look=(0, 0), white=WHITE, pupil=INK, lid=None):
        x, y, z = at
        few = self._in == 'ammo'
        self.ball(at, (r, r, r * 0.7), white, 7 if few else 8, 4)
        self.ball((x + look[0] * r * 0.4, y + look[1] * r * 0.4, z + r * 0.45), (r * 0.6, r * 0.64, r * 0.42), pupil, 6, 3 if few else 4)
        self.ball((x + look[0] * r * 0.4 - r * 0.2, y + look[1] * r * 0.4 - r * 0.25, z + r * 0.84), r * 0.2, WHITE, 4, 3)
        if lid:
            self.ball((x, y - r * 0.42, z), (r * 1.1, r * 0.7, r * 0.72), lid, 9, 5)

    def eyes(self, cx, y, z, gap, r, look=(0, 0), **kw):
        self.eye((cx - gap, y, z), r, (look[0], look[1]), **kw)
        self.eye((cx + gap, y, z), r, (look[0], look[1]), **kw)

    def cup(self, at, r, deep, outer, inner, tilt=55, rim=None, segs=16, wall=0.12):
        """A bowl whose mouth (radius `r`, its middle at `at`) leans to the eye by `tilt` degrees."""
        x, y, z = at
        c, s = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
        w = r * wall
        rows = [(-deep, 0), (-deep, r * 0.36), (-deep * 0.8, r * 0.7), (-deep * 0.42, r * 0.95), (0, r), (w * 0.6, r - w * 0.4), (0, r - w),
                (-deep * 0.35, r * 0.72), (-deep * 0.5, 0)]
        self.horn(x, [(y - h * c, z + h * s, tilt, q) for h, q in rows], lambda i, j: outer if i < 4 else (rim or outer) if i < 6 else inner, segs)

    def swirl(self, at, r, colour, wire, turns=1.6, n=14):
        """A painted spiral facing the eye."""
        x, y, z = at
        self.tube([(x + math.sin(turns * TAU * i / n) * r * i / n, y - math.cos(turns * TAU * i / n) * r * i / n, z, wire) for i in range(n + 1)], colour, 4)

    def leaf(self, pts, wide, colour, vein=None):
        """A long leaf, feather or petal along (x, y, z) points: thin, widest in its middle."""
        n = len(pts)
        self.tube([(*p, max(1.0, wide * math.sin(math.pi * (0.08 + 0.86 * i / (n - 1))) ** 0.8)) for i, p in enumerate(pts)], colour, 4 if self._in == 'ammo' else 6, 0.3)
        if vein:
            self.tube([(p[0], p[1], p[2] + wide * 0.26, max(0.6, wide * 0.09)) for p in pts], vein, 4)

    def flower(self, at, r, petals, middle, n=5):
        x, y, z = at
        for k in range(n):
            a = TAU * k / n
            self.ball((x + math.sin(a) * r * 0.62, y - math.cos(a) * r * 0.62, z), (r * 0.34, r * 0.5, r * 0.2), petals, 7, 4, math.degrees(a))
        self.ball((x, y, z + r * 0.12), (r * 0.28, r * 0.28, r * 0.24), middle, 7, 4)

    def star(self, at, r, deep, colour, points=5, inner=0.5, turn=0.0):
        x, y, z = at
        out = [(x + math.sin(math.pi * k / points + turn) * r * (inner if k % 2 else 1),
                y - math.cos(math.pi * k / points + turn) * r * (inner if k % 2 else 1), z + deep / 2) for k in range(points * 2)]
        self.plate(out, deep, colour, deep * 0.3)

    def puff(self, outline, at, deep, colour, light=None):
        """A cushion: a picture outline (x, y about `at`) swollen to `deep` px front and back."""
        x, y, z = at
        mx = sum(p[0] for p in outline) / len(outline)
        my = sum(p[1] for p in outline) / len(outline)
        steps = ((0.55, .88), (.86, .5), (1, 0), (.86, -.5), (.55, -.88))
        rows = [[(x + mx + (px - mx) * k, y + my + (py - my) * k, z + deep * h) for px, py in outline] for k, h in steps]
        self.rings([[(x + mx, y + my, z + deep)], *rows, [(x + mx, y + my, z - deep)]], lambda i, j: light if light and i == 0 else colour)

    def heart(self, at, r, deep, colour):
        out = []
        for k in range(18):
            t = TAU * k / 18
            out.append((r * .98 * math.sin(t) ** 3, -r * .9 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 15.5))
        self.puff(out, at, deep, colour)

    def studs(self, spots, r, colour=GOLD):
        for p in spots:
            self.ball(p, (r, r, r * 0.7), colour, 7, 4)

    def cone(self, a, b, r, colour, sides=8):
        """A spike from `a` (its foot, radius r) to the point `b`."""
        (x0, y0, z0), (x1, y1, z1) = a, b
        if sides <= 4:
            self.spike(a, b, r, colour, sides)
            return
        self.tube([(*a, r), (x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, z0 + (z1 - z0) * 0.5, r * 0.55), (*b, r * 0.1)], colour, sides)

    def spike(self, a, b, r, colour, sides=4, belly=0.0):
        """The cheapest spike: flat-sided, straight from `a` to its point. `belly`: a crystal, widest that share of the way along."""
        p, q = Vector(a), Vector(b)
        d = (q - p).normalized()
        u = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized()
        v = d.cross(u)
        def ring(at, k):  # noqa: E306
            return [tuple(at + u * math.cos(TAU * j / sides) * k + v * math.sin(TAU * j / sides) * k) for j in range(sides)]
        rows = [[tuple(p)], ring(p, r)]
        if belly:
            rows = [[tuple(p)], ring(p, r * 0.7), ring(p + (q - p) * belly, r)]
        self.rings([*rows, [tuple(q)]], colour)

    def fork(self, pts, colour, sides=9, n=8, bands=(), band=GOLD, tip=None):
        """A sling's two arms along `pts` of the left one (x, y, z, r), foot last; `bands` of (y, how tall, radius) round them."""
        def arm(X, s):
            self.tube(spline([(X(p[0]), *p[1:]) for p in pts], n), colour, sides)
            for x, y, tall, r in bands:
                self.collar(X(x), y - tall / 2, y + tall / 2, r, band, 12)
            if tip:
                x, y, r = tip[:3]
                self.ball((X(x), y, 0), r, tip[3], 10, 6)
        self.both(arm)

    def bow(self, pts, colour, wide=None, n=8, move=False):
        """A crossbow's limbs along `pts` of the left one, foot first. `move`: they work, and the band follows."""
        def limb(X, s):
            if move:
                self.moving(('flapr' if s > 0 else 'flapl') + '_tie', X(pts[0][0]), pts[0][1], pts[0][2])
            self.tube(spline([(X(p[0]), *p[1:]) for p in pts], n), colour, 8, wide or 1.0)
        self.both(limb)

    def eyelet(self, at, r, colour=GOLD, inside=None, deep=8):
        """A jewel or button facing the eye: a rim and a bright dome."""
        x, y, z = at
        self.ball(at, (r, r, deep * 0.7), colour, 8, 3)
        self.ball((x, y, z + deep * 0.4), (r * 0.68, r * 0.68, deep * 0.6), inside or '#ef5a8a~wet', 7, 4)

    def twine(self, x0, y0, y1, r, wire, turns, colour, per=7, sides=5, cz=0.0, r1=None):
        """A vine or rope wound round something upright, its radius going from `r` to `r1`."""
        n = turns * per
        r1 = r if r1 is None else r1
        self.tube([(x0 + math.sin(TAU * i / per) * (r + (r1 - r) * i / n), y0 + (y1 - y0) * i / n, cz + math.cos(TAU * i / per) * (r + (r1 - r) * i / n), wire)
                   for i in range(n + 1)], colour, sides)

    def flame(self, at, tall, wide, colours=('#f0562a', '#f8a23a', '#ffe07a'), lean=0.0, down=False):
        """A lick of fire standing on `at` (hanging from it if `down`): tongues of each colour, one before the other."""
        x, y, z = at
        way = 1 if down else -1
        for k, c in enumerate(colours):
            h, w = tall * (1 - k * 0.27), wide * (1 - k * 0.3)
            self.leaf([(x, y - way * w * 0.2, z + k * wide * 0.34), (x + lean * 0.2, y + way * h * 0.4, z + k * wide * 0.4), (x + lean, y + way * h, z + k * wide * 0.2)], w, c)

    def orbit(self, at, r, wire, colour, tilt, lean=0.0, n=18, sides=5, flat=1.0):
        """A ring round something, tipped to the eye by `tilt` degrees and leaned by `lean` on the picture."""
        x, y, z = at
        t, q = math.radians(tilt), math.radians(lean)
        pts = []
        for k in range(n):
            a = TAU * k / n
            px, py, pz = math.sin(a) * r, math.cos(a) * r * math.sin(t), math.cos(a) * r * math.cos(t)
            pts.append((x + px * math.cos(q) - py * math.sin(q), y + px * math.sin(q) + py * math.cos(q), z + pz, wire))
        self.tube(pts, colour, sides, flat, True)

    # -- shots -----------------------------------------------------------------------------------
    # A shot may have 600 triangles: ball(segs, rows) is 2 * segs * (rows - 1), an eye about 100.
    def balloon(self, colour, dark, knot=None, light=None, tall=1.0, segs=12):
        """A water balloon with a knot at its tail."""
        rows = [(-100, 0), (-90, 42), (-64, 78), (-26, 97), (14, 96), (52, 76), (80, 40), (90, 18), (94, 0)]
        self.lathe(0, [(y * tall, r) for y, r in rows], lambda i, j: (light or colour) if i < 2 else colour if i < 6 else dark, segs)
        self.lathe(0, [(90 * tall, 0), (90 * tall, 12), (108 * tall, 22), (112 * tall, 20), (106 * tall, 0)], knot or dark, 6)


_DRAWN = {}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pictures.json')) as f:
    PICTURES = json.load(f)


def launcher(draw):
    """Marks a function that draws one launcher (named as its id) into a `Kit`; several share a file."""
    _DRAWN[draw.__name__] = draw
    return draw


def run():
    """Draws the launcher build-models.mjs asked for (`... -- out.glb id`) over its painting."""
    ident = sys.argv[sys.argv.index('--') + 2]
    pic = PICTURES[ident]
    model = Kit(ident, pic['width'], (pic['seat'][0] / pic['width'], pic['muzzle'] / PIC_H))
    model.point('seat', *pic['seat'])
    _DRAWN[ident](model)
    finish(model)
