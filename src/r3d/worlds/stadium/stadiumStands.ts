/**
 * The Stadium's stands as geometry: two tiers of real steps bending round the goal, each step a concrete riser with a strip of fans on it
 * that sway in their own time, modelled fans in the front rows, the rail between the tiers. Pure of Phaser; drawn farthest first.
 */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { fenceZ, patch, uvOf } from './stadiumKit';
import { BOXES, CLOTHES, CROWDS, HAIR, SKIN, STANDS } from './stadium.data';

/** A strip's length to its height, as painted. */
const STRIP = BOXES.crowd_a[2] / BOXES.crowd_a[3];

export interface Step {
  /** Depth of its middle (share of the eye's distance), the real height of its floor and of the riser's foot. */
  readonly z: number;
  readonly y: number;
  readonly foot: number;
  /** The seen height of a fan standing here, as a real length. */
  readonly fan: number;
  readonly upper: boolean;
}

/** A height `up` (share of the view's height) above where the ground shows at the goal line, as a real height at depth `z`. */
function heightAt(s: Stage, up: number, z: number): number {
  const ground = s.eyeY + (s.floorY - s.eyeY) * seenAt(fenceZ(s));
  return s.eyeY + (ground + up * s.height - s.eyeY) / seenAt(z);
}

/** Every step from the front to the back. */
export function stepsOf(s: Stage): Step[] {
  const pick = (v: { readonly tall: number; readonly wide: number }): number =>
    s.tall ? v.tall : v.wide;
  const z0 = fenceZ(s) - STANDS.back;
  const out: Step[] = [];
  for (let i = 0; i < STANDS.lower + STANDS.upper; i++) {
    const upper = i >= STANDS.lower;
    const z = z0 - i * STANDS.tread;
    const up = pick(STANDS.first) + i * pick(STANDS.rise) + (upper ? pick(STANDS.band) : 0);
    const y = heightAt(s, up, z);
    out.push({
      z,
      y,
      foot: out.length ? (out[out.length - 1] as Step).y : s.floorY,
      fan: (pick(STANDS.crowd) * s.height) / seenAt(z),
      upper,
    });
  }
  return out;
}

/** Half the length of a step, past both sides of the view however far the eye slides. */
export const reachOf = (s: Stage, z: number): number =>
  (s.width / 2 / seenAt(z)) * 1.18 + s.d * 0.12;

/** A step's depth at `t` across (-1 to 1): the ends bend toward the eye. */
export const bendAt = (s: Stage, z: number, t: number): number =>
  (z + STANDS.bend * t * t * 0.6) * s.d;

const mul = (c: Rgb, k: number): Rgb => c.map((v) => v * k);

/** A modelled fan: a turned body of three lit sides, a head and hair, arms down or up. */
function fan(b: Builder, s: Stage, x: number, y: number, z: number, h: number, seed: number): void {
  const [wu, wv] = patch();
  const phase = (seed * 2.399) % 6.283;
  const haze = hazeAt(s, z / s.d) * 0.4;
  const of = <T>(l: readonly T[], k: number): T => l[Math.floor(k) % l.length] as T;
  const cloth = of(CLOTHES, seed * 1.7);
  const skin = of(SKIN, seed * 1.3 + 1);
  const hair = of(HAIR, seed * 2.1);
  const p = (px: number, py: number, rgb: Rgb, k: number): number =>
    b.point(
      [x + px * h, y + py * h, z],
      wu,
      wv,
      mul(rgb, k),
      1,
      KIND.prop,
      haze,
      STANDS.sway * (py + 0.2),
      phase,
    );
  const up = seed % 3;
  // Arms behind the body, raised for some.
  for (const d of [-1, 1]) {
    const high = up === 0 || (up === 1 && d < 0);
    const [ax, ay] = high ? [0.3, 1.02] : [0.31, 0.24];
    b.quad(
      p(d * 0.16, 0.56, cloth, 0.86),
      p(d * 0.25, 0.5, cloth, 0.86),
      p(d * (ax + 0.05), ay, skin, 0.96),
      p(d * (ax - 0.05), ay, skin, 0.96),
    );
  }
  const sides: readonly (readonly [number, number, number])[] = [
    [-0.23, -0.1, 0.92],
    [-0.1, 0.12, 1.08],
    [0.12, 0.23, 0.76],
  ];
  for (const [l, r, k] of sides)
    b.quad(
      p(l * 0.8, 0.6, cloth, k * 1.05),
      p(r * 0.8, 0.6, cloth, k * 1.05),
      p(r, -0.2, cloth, k * 0.8),
      p(l, -0.2, cloth, k * 0.8),
    );
  const ring = (cy: number, r: number, rgb: Rgb, from: number, to: number): void => {
    const mid = p(-0.04, cy + 0.03, rgb, 1.08);
    const n = 6;
    let last = -1;
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      const q = p(Math.cos(a) * r, cy + Math.sin(a) * r, rgb, 0.92 - 0.16 * Math.cos(a));
      if (last >= 0) b.index.push(mid, last, q);
      last = q;
    }
  };
  ring(0.76, 0.165, skin, 0, Math.PI * 2);
  ring(0.79, 0.18, hair, -0.1, Math.PI + 0.1);
}

/** The whole of the stands. `full` false: fewer modelled fans. */
export function stands(b: Builder, s: Stage, full: boolean): void {
  const steps = stepsOf(s);
  const n = STANDS.segments;
  const crowds = CROWDS.map((c) => uvOf(c));
  const [bu0, bv0, bu1, bv1] = uvOf('band');
  const counts: readonly number[] = full ? STANDS.fans.full : STANDS.fans.low;
  for (let i = steps.length - 1; i >= 0; i--) {
    const st = steps[i] as Step;
    const half = reachOf(s, st.z);
    const haze = hazeAt(s, st.z) * (st.upper ? 0.62 : 0.5);
    const lit = (st.upper ? 0.94 : 0.98) - i * 0.012;
    // The last step back has its wall behind the fans.
    if (i === steps.length - 1)
      riser(b, s, st, half, st.y - st.fan * 0.1, st.y + st.fan * 0.3, haze, 0.8);
    for (let k = 0; k < n; k++) {
      const t0 = (k / n) * 2 - 1;
      const t1 = ((k + 1) / n) * 2 - 1;
      const [u0, v0, u1, v1] = crowds[(k * 3 + i * 5) % crowds.length] as (typeof crowds)[number];
      const flip = (k + i) % 2 === 1;
      // As much of a strip as is this long (nobody is squeezed), from a different place each time.
      const span = (u1 - u0) * Math.min(1, (2 * half) / n / (st.fan * STRIP));
      const from = u0 + ((k * 0.37 + i * 0.21) % 1) * (u1 - u0 - span);
      const [l, r] = flip ? [from + span, from] : [from, from + span];
      const phase = (k * 0.55 + i * 0.9) % 6.283;
      const p = (t: number, y: number, u: number, v: number, sway: number, g: number): number =>
        b.point(
          [t * half, y, bendAt(s, st.z, t)],
          u,
          v,
          [g, g, g],
          1,
          KIND.prop,
          haze,
          sway,
          phase,
        );
      const top = st.y + st.fan;
      const foot = st.y - st.fan * 0.12;
      b.quad(
        p(t0, top, l, v0, STANDS.sway, lit * 1.04),
        p(t1, top, r, v0, STANDS.sway, lit * 1.04),
        p(t1, foot, r, v1, 0, lit),
        p(t0, foot, l, v1, 0, lit),
      );
    }
    const rows = counts[i] ?? 0;
    for (let k = 0; k < rows; k++) {
      const t = ((k + 0.5 + ((k * 7 + i * 3) % 5) * 0.06) / rows) * 2 - 1;
      const at = bendAt(s, st.z + 0.012, t);
      fan(
        b,
        s,
        t * half * 0.9,
        st.y,
        at,
        st.fan * (0.92 + ((k * 5) % 4) * 0.04),
        k * 3 + i * 11 + 1,
      );
    }
    const lip = st.y - st.fan * 0.02;
    if (st.upper && i === STANDS.lower) {
      // The rail between the tiers, with its bright panels.
      for (let k = 0; k < n; k++) {
        const t0 = (k / n) * 2 - 1;
        const t1 = ((k + 1) / n) * 2 - 1;
        const p = (t: number, y: number, u: number, v: number): number =>
          b.point(
            [t * half, y, bendAt(s, st.z + 0.03, t)],
            u,
            v,
            [1.04, 1.04, 1.04],
            1,
            KIND.prop,
            haze * 0.8,
          );
        b.quad(
          p(t0, lip + st.fan * 0.14, bu0, bv0),
          p(t1, lip + st.fan * 0.14, bu1, bv0),
          p(t1, st.foot, bu1, bv1),
          p(t0, st.foot, bu0, bv1),
        );
      }
    } else riser(b, s, st, half, st.foot, lip, haze, 1);
  }
}

/** The concrete front of a step: lit along its edge, dark at its foot. */
function riser(
  b: Builder,
  s: Stage,
  st: Step,
  half: number,
  foot: number,
  top: number,
  haze: number,
  k: number,
): void {
  const n = STANDS.segments;
  const p = (t: number, y: number, g: number): number =>
    b.point(
      [t * half, y, bendAt(s, st.z + 0.02, t)],
      0,
      0,
      mul(STANDS.concrete, g * k),
      1,
      KIND.plain,
      haze,
    );
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * 2 - 1;
    const t1 = ((i + 1) / n) * 2 - 1;
    b.quad(p(t0, top, 1.5), p(t1, top, 1.5), p(t1, foot, 0.85), p(t0, foot, 0.85));
  }
}
