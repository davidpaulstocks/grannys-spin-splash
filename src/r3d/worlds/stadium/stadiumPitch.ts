/** The pitch: its painted lines, the goal with its net and the boards behind it, as real geometry on the grass. */

import { seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { fenceZ, uvOf } from './stadiumKit';
import { bendAt, reachOf } from './stadiumStands';
import { ADS, BOARDS, GOAL, PITCH } from './stadium.data';

const pick = (s: Stage, v: { readonly tall: number; readonly wide: number }): number =>
  s.tall ? v.tall : v.wide;
export const goalLineZ = (s: Stage): number => fenceZ(s) + PITCH.goalLine;

/** One white line on the grass through `pts` of [x px, z share], `PITCH.line` px wide on the ground. */
function line(b: Builder, s: Stage, pts: readonly (readonly [number, number])[]): void {
  const w = PITCH.line / 2;
  const at = pts.map(([x, z]) => [x, z * s.d] as const);
  const ids = at.map(([x, z], i) => {
    const [ax, az] = at[Math.max(0, i - 1)] as readonly [number, number];
    const [bx, bz] = at[Math.min(at.length - 1, i + 1)] as readonly [number, number];
    const n = Math.hypot(bx - ax, bz - az) || 1;
    // A line across the view is seen edge on: it is laid wider, so it never thins to nothing.
    const wide = w * (1 + 1.5 * Math.abs((bx - ax) / n));
    const ox = (-(bz - az) / n) * w;
    const oz = ((bx - ax) / n) * wide;
    const p = (k: number): number =>
      b.point(
        [x + ox * k, s.floorY + 0.6, z + oz * k],
        0,
        0,
        PITCH.colour,
        PITCH.alpha,
        KIND.plain,
        hazeAt(s, z / s.d) * 0.7,
      );
    return [p(-1), p(1)] as const;
  });
  for (let i = 1; i < ids.length; i++) {
    const [a, c] = ids[i - 1] as readonly [number, number];
    const [e, f] = ids[i] as readonly [number, number];
    b.quad(a, c, f, e);
  }
}

export function lines(b: Builder, s: Stage): void {
  const u = s.width / 2;
  const g = goalLineZ(s);
  const wide = reachOf(s, g);
  line(b, s, [
    [-wide, g],
    [wide, g],
  ]);
  for (const { half, deep } of [PITCH.six, PITCH.box])
    line(
      b,
      s,
      [
        [-half * u, g],
        [-half * u, g + deep],
        [half * u, g + deep],
        [half * u, g],
      ].map(([x, z]) => [x, z] as [number, number]),
    );
  // The spot, and the arc before the box.
  const spot = g + PITCH.spot;
  const r = (PITCH.arc * s.d) / 1.4;
  line(b, s, [
    [-9, spot],
    [9, spot],
  ]);
  const edge = PITCH.box.deep - PITCH.spot;
  const a0 = Math.asin(Math.min(1, (edge * s.d) / r));
  line(
    b,
    s,
    [...Array(11).keys()].map((i) => {
      const a = a0 + ((Math.PI - 2 * a0) * i) / 10;
      return [Math.cos(a) * r, spot + (Math.sin(a) * r) / s.d] as [number, number];
    }),
  );
}

/** The boards along the back, following the stands' bend: a lit top, a front of one bright colour each. */
export function boards(b: Builder, s: Stage): void {
  const z = fenceZ(s) - BOARDS.back;
  const h = (pick(s, BOARDS.h) * s.height) / seenAt(z);
  const half = reachOf(s, z);
  const w = h * (300 / 84);
  const n = Math.ceil((half * 2) / w);
  const haze = hazeAt(s, z) * 0.35;
  for (let i = 0; i < n; i++) {
    const [u0, v0, u1, v1] = uvOf(ADS[(i * 2) % ADS.length] ?? 'ad_ball');
    const t0 = (i / n) * 2 - 1;
    const t1 = ((i + 0.965) / n) * 2 - 1;
    const p = (t: number, y: number, back: number, u: number, v: number, g: number): number =>
      b.point(
        [t * half, s.floorY + y, bendAt(s, z - back, t)],
        u,
        v,
        [g, g, g],
        1,
        KIND.prop,
        haze,
      );
    const T = BOARDS.thick;
    b.quad(
      p(t0, h * 1.02, T, u0, v0, 1.25),
      p(t1, h * 1.02, T, u1, v0, 1.25),
      p(t1, h, 0, u1, v0, 1.25),
      p(t0, h, 0, u0, v0, 1.25),
    );
    b.quad(
      p(t0, h, 0, u0, v0, 1.03),
      p(t1, h, 0, u1, v0, 1.03),
      p(t1, 0, 0, u1, v1, 0.94),
      p(t0, 0, 0, u0, v1, 0.94),
    );
  }
}

/** The goal: two posts and a bar of three lit sides each, the net's back, top and sides, and its shadow on the grass. */
export function goal(b: Builder, s: Stage): void {
  const z = goalLineZ(s);
  const { h } = standAt(s, { x: 0, z, h: pick(s, GOAL.h) });
  const w = pick(s, GOAL.half) * (s.width / 2);
  const y0 = s.floorY;
  const r = (GOAL.post * s.height) / seenAt(z);
  const deep = GOAL.deep * s.d;
  const front = z * s.d;
  const back = front - deep;
  const haze = hazeAt(s, z) * 0.4;
  blob(b, [0, y0 + 0.4, front - deep * 0.3], w * 1.12, deep * 0.9, 0.34);
  const [u0, v0, u1, v1] = uvOf('net');
  type P = readonly [number, number, number];
  const mesh = (a: P, c: P, d: P, e: P, k: number, alpha: number): void => {
    const p = (q: P, u: number, v: number): number =>
      b.point(q, u, v, [k, k, k], alpha, KIND.prop, haze);
    b.quad(p(a, u0, v0), p(c, u1, v0), p(d, u1, v1), p(e, u0, v1));
  };
  // The back in three lengths and the sides, sloping out from the top; then the roof.
  const top = back + deep * 0.45;
  for (let i = 0; i < 3; i++) {
    const x0 = -w + (2 * w * i) / 3;
    const x1 = -w + (2 * w * (i + 1)) / 3;
    mesh([x0, y0 + h, top], [x1, y0 + h, top], [x1, y0, back], [x0, y0, back], 0.95, 0.75);
    mesh([x0, y0 + h, top], [x1, y0 + h, top], [x1, y0 + h, front], [x0, y0 + h, front], 1.05, 0.7);
  }
  for (const d of [-1, 1])
    mesh(
      [d * w, y0 + h, top],
      [d * w, y0 + h, front],
      [d * w, y0, front],
      [d * w, y0, back],
      0.85,
      0.7,
    );
  const bar = (a: P, c: P, k: readonly [number, number, number], up: boolean): void => {
    // Three sides of a round post: lit left (or top), middle, shaded.
    const cuts = [-1, -0.35, 0.4, 1];
    for (let i = 0; i < 3; i++) {
      const o = (cuts[i] ?? 0) * r;
      const q = (cuts[i + 1] ?? 0) * r;
      const c0: Rgb = GOAL.white.map((v) => v * (k[i] ?? 1));
      const p = (at: P, off: number): number =>
        b.point(
          up ? [at[0] + off, at[1], at[2]] : [at[0], at[1] - off, at[2]],
          0,
          0,
          c0,
          1,
          KIND.plain,
          haze,
        );
      b.quad(p(a, o), p(a, q), p(c, q), p(c, o));
    }
  };
  // Stays at the back, thin; then the posts and the bar in front.
  for (const d of [-1, 1])
    bar([d * w, y0 + h + r, front], [d * w, y0, front], [1, 1.08, 0.72], true);
  bar([-w - r, y0 + h, front], [w + r, y0 + h, front], [1.1, 1, 0.74], false);
}
