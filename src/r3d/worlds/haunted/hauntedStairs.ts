/** The wonky staircase up the left wall to the landing: no two steps alike, a banister that leans, a post with a knob at its foot. All real faces, farthest first. */

import type { Stage } from '../../diorama/dioramaRules';
import { blob, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { BOXES, STAIRS } from './haunted.data';
import { face, grey, pick, plain, roomOf, wallAt, type P3, type Quad } from './hauntedKit';

const WOOD: Rgb = [0.62, 0.4, 0.5];
const RAIL: Rgb = [0.8, 0.54, 0.58];
const INK: Rgb = [0.17, 0.11, 0.26];

export interface Step {
  /** Its front edge's depth, its tread's height at the wall and at the banister, and its inner edge. */
  readonly z: number;
  readonly deep: number;
  readonly y: number;
  readonly yIn: number;
  readonly inner: number;
}

/** The steps, the lowest first; the last is the landing. */
export function stepsOf(s: Stage): readonly Step[] {
  const r = roomOf(s);
  const n = STAIRS.steps;
  const [foot, top] = [pick(s, STAIRS.foot) * s.d, STAIRS.top * s.d];
  const rise = ((r.top - r.floor) * STAIRS.up) / n;
  const run = (foot - top) / (n - 1);
  const inner = -r.x * pick(s, STAIRS.inner);
  return Array.from({ length: n }, (_, i) => {
    const wonk = STAIRS.wonk[i % STAIRS.wonk.length] ?? 0;
    const last = i === n - 1;
    return {
      z: foot - i * run + wonk * run * 0.4,
      deep: last ? foot - i * run - r.back : run * 1.5,
      y: r.floor + rise * (i + 1 + wonk * 0.5),
      yIn: r.floor + rise * (i + 1 - wonk * 0.5),
      inner: inner * (1 + wonk * 0.12),
    };
  });
}

/** A post of the banister: an ink back and a lit front, leaning. */
function post(b: Builder, s: Stage, at: P3, h: number, w: number, lean: number, rgb: Rgb): void {
  const [x, y, z] = at;
  const q = (k: number): Quad => [
    [x - w * k + lean, y + h, z],
    [x + w * k + lean, y + h, z],
    [x + w * k, y, z],
    [x - w * k, y, z],
  ];
  plain(b, s, q(0.5 + 2.4 / w), INK);
  plain(
    b,
    s,
    q(0.5),
    rgb,
    rgb.map((v) => v * 0.8),
  );
}

export function stairs(b: Builder, s: Stage): void {
  const r = roomOf(s);
  const all = stepsOf(s);
  const h = (r.top - r.floor) * STAIRS.rail;
  const w = Math.max(5, h * 0.09);
  const head = (p: Step, i: number): P3 => [p.inner - w + (STAIRS.wonk[i] ?? 0) * h * 0.4, p.yIn + h, p.z - p.deep * 0.2];
  const first = all[0];
  if (!first) return;
  // In front of the lowest step.
  blob(b, [(first.inner - r.x) / 2, r.floor, first.z + 6], (r.x + first.inner) * 0.6, r.bay * 0.12, 0.34);
  for (let i = all.length - 1; i >= 0; i--) {
    const p = all[i];
    if (!p) continue;
    const below = all[i - 1];
    const wall = -wallAt(r, p.y);
    const [y0, y0In] = below ? [below.y, below.yIn] : [r.floor, r.floor];
    const lit = 0.84 + (i % 2) * 0.05;
    // The side that faces the hall, down to the floor.
    face(
      b,
      s,
      'side',
      [
        [p.inner, p.yIn, p.z - p.deep],
        [p.inner, p.yIn, p.z],
        [p.inner, r.floor, p.z],
        [p.inner, r.floor, p.z - p.deep],
      ],
      [grey(0.62), grey(0.86)],
      0.72,
    );
    face(
      b,
      s,
      'tread',
      [
        [wall, p.y, p.z - p.deep],
        [p.inner, p.yIn, p.z - p.deep],
        [p.inner, p.yIn, p.z],
        [wall, p.y, p.z],
      ],
      [grey(lit + 0.1), grey(lit + 0.2)],
    );
    face(
      b,
      s,
      'riser',
      [
        [wall, p.y, p.z],
        [p.inner, p.yIn, p.z],
        [p.inner, y0In, p.z],
        [wall, y0, p.z],
      ],
      [grey(lit - 0.06), grey(lit + 0.08)],
      0.82,
    );
    // Two sticks a step and the length of rail over them, up to the next.
    const next = all[i + 1];
    const a = head(p, i);
    const lean = (STAIRS.wonk[i] ?? 0) * h * 0.4;
    post(b, s, [p.inner - w, p.yIn, p.z - p.deep * 0.2], h, w, lean, WOOD);
    if (next) {
      const c = head(next, i + 1);
      post(b, s, [(p.inner + next.inner) / 2 - w, (p.yIn + next.yIn) / 2, (p.z + next.z) / 2 - p.deep * 0.2], h, w, lean * 0.5, WOOD);
      const bar = (t: number, rgb: Rgb): void =>
        plain(
          b,
          s,
          [
            [c[0], c[1] + t, c[2]],
            [a[0], a[1] + t, a[2]],
            [a[0], a[1] - t, a[2]],
            [c[0], c[1] - t, c[2]],
          ],
          rgb,
        );
      bar(w * 1.1 + 2.4, INK);
      bar(w * 1.1, RAIL);
    }
  }
  // The post at the foot, with its knob.
  const nh = h * 1.75;
  const nw = (nh * BOXES.newel[2]) / BOXES.newel[3] / 2;
  const [x, z] = [first.inner - w, first.z + 4];
  blob(b, [x, r.floor, z], nw * 1.6, nw * 0.7, 0.4);
  face(
    b,
    s,
    'newel',
    [
      [x - nw, r.floor + nh, z],
      [x + nw, r.floor + nh, z],
      [x + nw, r.floor, z],
      [x - nw, r.floor, z],
    ],
    [grey(0.96), grey(1.04)],
  );
}
