/**
 * The shapes of the bold sticker style (`stickerStyle.ts`), pure: every outline is a list of points
 * that can be grown by `grow` px all round, so one function gives a sticker's face, its die-cut
 * border and its extruded slab. A tilted rounded slab with one heavy corner, an arch badge, a
 * scalloped burst, a circle, a heart and a drop; plus the chord a shine streak may fill across a
 * badge, and the steps of an airbrushed gradient. Unit-tested in `tests/unit/stickerStyle.test.ts`.
 */

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** An outline grown by `grow` px all round. */
export type Outline = (grow: number) => Pt[];

const TAU = Math.PI * 2;

/** A circle of radius `r`. */
export const circleOutline =
  (r: number, cx = 0, cy = 0, n = 40): Outline =>
  (grow) =>
    Array.from({ length: n }, (_, i) => ({
      x: cx + Math.cos((i / n) * TAU) * (r + grow),
      y: cy + Math.sin((i / n) * TAU) * (r + grow),
    }));

/** Quarter-circle corner points (from angle `a0`, a quarter turn) round (cx, cy). */
function corner(cx: number, cy: number, r: number, a0: number, out: Pt[]): void {
  const n = Math.max(2, Math.round(r / 3));
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (Math.PI / 2);
    out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
}

/**
 * A rounded slab `w` by `h` centred on (0, 0), corner radii top-left, top-right, bottom-right,
 * bottom-left (one heavy corner gives the sign-board look).
 */
export const slabOutline =
  (w: number, h: number, radii: readonly [number, number, number, number]): Outline =>
  (grow) => {
    const hw = w / 2;
    const hh = h / 2;
    const [r0, r1, r2, r3] = radii.map((v) => Math.max(0.5, Math.min(v, hw, hh) + grow)) as [
      number,
      number,
      number,
      number,
    ];
    const o: Pt[] = [];
    corner(hw - r1 + grow, -hh + r1 - grow, r1, -Math.PI / 2, o);
    corner(hw - r2 + grow, hh - r2 + grow, r2, 0, o);
    corner(-hw + r3 - grow, hh - r3 + grow, r3, Math.PI / 2, o);
    corner(-hw + r0 - grow, -hh + r0 - grow, r0, Math.PI, o);
    return o;
  };

/** An arch badge: a half circle of radius `r` on a body `r * 2` wide and `body` tall, rounded at its feet. */
export const archOutline =
  (r: number, body: number, foot = 14): Outline =>
  (grow) => {
    const R = r + grow;
    const o: Pt[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      o.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
    }
    const f = Math.min(foot, body) + grow;
    corner(R - f, body + grow - f, f, 0, o);
    corner(-R + f, body + grow - f, f, Math.PI / 2, o);
    return o;
  };

/** A scalloped burst: `n` round bumps of depth `bump` on a circle of radius `r`. */
export const burstOutline =
  (r: number, n: number, bump: number, cx = 0, cy = 0): Outline =>
  (grow) => {
    const o: Pt[] = [];
    const steps = n * 8;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const rr = r + grow + bump * Math.abs(Math.cos((a * n) / 2));
      o.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    return o;
  };

/** A heart `r` px in radius, its middle at (cx, cy). */
export const heartOutline =
  (r: number, cx = 0, cy = 0): Outline =>
  (grow) => {
    const o: Pt[] = [];
    const s = (r + grow) / 16;
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * TAU;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      o.push({ x: cx + x * s, y: cy - y * s - 1.5 * s });
    }
    return o;
  };

/** A water drop `r` px in radius, pulled to a point at the top. */
export const dropOutline =
  (r: number, cx = 0, cy = 0): Outline =>
  (grow) => {
    const o: Pt[] = [];
    const R = r + grow;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      const pull = Math.max(0, -Math.sin(a)) ** 3;
      o.push({ x: cx + Math.cos(a) * R * (1 - pull * 0.85), y: cy + Math.sin(a) * R - pull * R });
    }
    return o;
  };

/** A star of `n` points, outer radius `r`, inner `inner` of it. */
export function starPoints(r: number, inner: number, n: number, cx = 0, cy = 0): Pt[] {
  const o: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 === 0 ? r : r * inner;
    o.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  return o;
}

/** Each point turned by `rot` about (0, 0). */
export function turn(pts: readonly Pt[], rot: number): Pt[] {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return pts.map((p) => ({ x: p.x * c - p.y * s, y: p.x * s + p.y * c }));
}

/** Each point moved by (dx, dy). */
export function shift(pts: readonly Pt[], dx: number, dy: number): Pt[] {
  return pts.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

/** Colour `a` mixed `share` of the way to `b` (0xRRGGBB). */
export function mixColour(a: number, b: number, share: number): number {
  const ch = (c: number, s: number): number => (c >> s) & 0xff;
  const m = (s: number): number => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * share);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

/**
 * The bands of an airbrushed gradient: `steps` colours from `from` (the outermost, filled first) to
 * `to` (the innermost), each with how far it shrinks (a share of the shape's size) and how far up-left
 * it drifts (towards the light), so the light pools at the top left.
 */
export function gradientSteps(
  from: number,
  to: number,
  steps: number,
): { colour: number; shrink: number; drift: number }[] {
  return Array.from({ length: steps }, (_, i) => {
    const k = steps === 1 ? 1 : i / (steps - 1);
    return { colour: mixColour(from, to, k), shrink: k * 0.55, drift: k * 0.22 };
  });
}

/**
 * How long a shine streak turned 45 degrees may be at `d` px from a badge's middle so it stays inside
 * a circle of radius `r` (the chord's length; 0 outside it).
 */
export function chordAt(r: number, d: number): number {
  return Math.abs(d) >= r ? 0 : 2 * Math.sqrt(r * r - d * d);
}

/**
 * A shine sweeping across a badge of radius `r`, `k` 0..1 through the sweep: how far its middle is
 * from the badge's middle along the sweep (from the top left to the bottom right), how long it may be
 * there to stay inside the badge, and how bright (it fades in and out at the ends).
 */
export function shineSweep(k: number, r: number): { d: number; len: number; alpha: number } {
  const u = Math.max(0, Math.min(1, k));
  const d = (u * 2 - 1) * r;
  return { d, len: chordAt(r, d), alpha: Math.sin(u * Math.PI) };
}
