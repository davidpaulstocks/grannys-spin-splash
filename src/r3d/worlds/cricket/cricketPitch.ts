/** What lies on the green: the pale strip with its worn ends and creases, the stumps at the far end and the boundary rope, as real geometry on the grass. */

import { seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { ROPE, SCREEN, STRIP, STUMPS } from './cricket.data';
import { face, fenceZ, mul, pick, post } from './cricketKit';

const stripFar = (s: Stage): number => fenceZ(s) + STRIP.off;

/** A flat length of ground from `z0` to `z1` between two half-widths, with soft sides. */
function band(b: Builder, s: Stage, z0: number, z1: number, half: number, rgb: Rgb, a: number): void {
  const soft = half * STRIP.edge * 1.6;
  const n = 5;
  const xs = [-half - soft, -half + soft, half - soft, half + soft];
  const ids: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n;
    // The light falls off toward the eye, as the lawn's does.
    const lit = 1.06 - 0.24 * Math.max(0, z / 0.62);
    const ends = i === 0 || i === n ? 0 : 1;
    ids.push(
      xs.map((x, k) =>
        b.point(
          [x, s.floorY + 0.4, z * s.d],
          0,
          0,
          mul(rgb, lit),
          k === 0 || k === 3 ? 0 : a * (z1 === STRIP.near ? 1 : ends),
          KIND.plain,
          hazeAt(s, z),
        ),
      ),
    );
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++)
      b.quad(
        ids[i]?.[k] ?? 0,
        ids[i]?.[k + 1] ?? 0,
        ids[i + 1]?.[k + 1] ?? 0,
        ids[i + 1]?.[k] ?? 0,
      );
}

/** A bowler's scuff: a worn patch, strongest in the middle and gone at its edge. */
function scuff(b: Builder, s: Stage, x: number, z: number, w: number, d: number, a: number): void {
  const haze = hazeAt(s, z);
  const mid = b.point([x, s.floorY + 0.5, z * s.d], 0, 0, STRIP.worn, a, KIND.plain, haze);
  const ring = [...Array(15).keys()].map((i) => {
    const t = (i / 14) * Math.PI * 2;
    const r = 1 + 0.12 * Math.sin(i * 2.3) * Math.sin(t / 2);
    return b.point(
      [x + Math.cos(t) * w * r, s.floorY + 0.5, z * s.d + Math.sin(t) * d * r],
      0,
      0,
      STRIP.worn,
      0,
      KIND.plain,
      haze,
    );
  });
  for (let i = 0; i < 14; i++) b.index.push(mid, ring[i] ?? 0, ring[i + 1] ?? 0);
}

/** The pale strip, its worn ends and its white creases. */
export function strip(b: Builder, s: Stage): void {
  const u = s.width / 2;
  const half = pick(s, STRIP.half) * u;
  const far = stripFar(s);
  band(b, s, far, STRIP.near, half, STRIP.colour, 0.82);
  const crease = far + STRIP.crease;
  for (const [x, z, w, d, a] of STRIP.scuffs)
    scuff(b, s, x * half, z < 0 ? crease - z : z, w * half, d * s.d, a);
  const white = (x0: number, z0: number, x1: number, z1: number): void => {
    const haze = hazeAt(s, z0) * 0.6;
    face(
      b,
      [
        [x0, s.floorY + 0.8, z0 * s.d],
        [x1, s.floorY + 0.8, z0 * s.d],
        [x1, s.floorY + 0.8, z1 * s.d],
        [x0, s.floorY + 0.8, z1 * s.d],
      ],
      STRIP.white,
      haze,
      1,
      0.9,
    );
  };
  const w = STRIP.line;
  // A line across the view is seen edge on: it is laid deeper, so it never thins to nothing.
  const across = (z: number, k: number): void => white(-half * k, z, half * k, z + (w * 2.6) / s.d);
  across(far + 0.035, 0.82);
  across(crease, 1.12);
  across(STRIP.nearCrease, 1.02);
  for (const d of [-1, 1]) {
    const x = d * half * 0.82;
    white(x - w / 2, far + 0.035, x + w / 2, crease + 0.05);
    white(x - w / 2, STRIP.nearCrease - 0.03, x + w / 2, STRIP.nearCrease + 0.14);
  }
}

/** Three stumps with their two bails at the strip's far end. */
export function stumps(b: Builder, s: Stage): void {
  const z = stripFar(s) + 0.04;
  const { h } = standAt(s, { x: 0, z, h: pick(s, STUMPS.h) });
  const haze = hazeAt(s, z) * 0.4;
  const zd = z * s.d;
  const y = s.floorY;
  const r = (h * STUMPS.thick) / 2;
  blob(b, [h * 0.12, y + 1, zd + h * 0.05], h * 0.42, h * 0.16, 0.36);
  for (const i of [-1, 0, 1])
    post(b, i * h * STUMPS.gap, y, y + h, zd, r, STUMPS.wood, haze, SCREEN.ink);
  for (const d of [-0.5, 0.5]) {
    const x = d * h * STUMPS.gap;
    const l = h * STUMPS.gap * 0.44;
    const bail = (k: number, c: Rgb): void =>
      face(
        b,
        [
          [x - l * k, y + h + r * 1.5 * k, zd],
          [x + l * k, y + h + r * 1.5 * k, zd],
          [x + l * k, y + h - r * 0.7 * k, zd],
          [x - l * k, y + h - r * 0.7 * k, zd],
        ],
        c,
        haze,
        0.85,
      );
    bail(1.18, SCREEN.ink);
    bail(0.92, STUMPS.bail);
  }
}

/** The rope round the green: a soft shadow, then a round rope of twisted cream and pink, lit from the left. */
export function rope(b: Builder, s: Stage): void {
  const u = s.width / 2;
  const far = fenceZ(s) + ROPE.off;
  const half = pick(s, ROPE.half) * u;
  const mid = far + ROPE.deep;
  const n = ROPE.steps;
  const at = (i: number): readonly [number, number] => {
    // Only the far half of the oval is ever in the view.
    const a = Math.PI + (Math.PI * i) / n;
    return [Math.cos(a) * half, (mid + Math.sin(a) * ROPE.deep) * s.d];
  };
  const t = ROPE.thick;
  for (const pass of [0, 1])
    for (let i = 0; i < n; i++) {
      const [x0, z0] = at(i);
      const [x1, z1] = at(i + 1);
      const haze = hazeAt(s, z0 / s.d) * 0.5;
      const up = t / Math.min(1, seenAt(z0 / s.d) * 1.35);
      if (pass === 0) {
        const y = s.floorY + 0.5;
        face(b, [[x0 + 4, y, z0 - t * 0.6], [x1 + 4, y, z1 - t * 0.6], [x1 + 8, y, z1 + t * 1.7], [x0 + 8, y, z0 + t * 1.7]], [0.12, 0.26, 0.2], 0, 1, 0.32);
        continue;
      }
      const c = i % 2 ? ROPE.a : ROPE.b;
      const cut = (lo: number, hi: number, k: number): void =>
        face(b, [[x0, s.floorY + up * hi, z0], [x1, s.floorY + up * hi, z1], [x1, s.floorY + up * lo, z1], [x0, s.floorY + up * lo, z0]], mul(c, k), haze);
      cut(-0.06, 1.12, 0.3);
      cut(0.5, 1, 1.06);
      cut(0.05, 0.5, 0.82);
    }
}
