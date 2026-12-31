/** The Castle's hall itself: the far wall with its great window, the bays down each side, the columns that stand out from them, the arches and roof over all, the dais and the carpet. */

import type { Stage } from '../../diorama/dioramaRules';
import { blob, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { BOXES, HALL } from './castle.data';
import { face, grey, hallOf, plain, type Hall, type P3 } from './castleKit';

/** The left wall is behind its own windows' light, so it is cool; the right wall has the torches and takes the windows' light on its face. */
const COOL: Rgb = [0.82, 0.86, 1.02];
const WARM: Rgb = [1.08, 1.0, 0.94];
const SHADE: Rgb = [0.5, 0.48, 0.7];
const LIT: Rgb = [0.86, 0.8, 0.88];
const INK: Rgb = [0.2, 0.15, 0.3];

/** The roof: boarded slopes from the walls to the ridge, dark at the ridge. */
function roof(b: Builder, s: Stage, h: Hall): void {
  for (let i = 0; i < h.bays; i++) {
    const [z0, z1] = [h.back + i * h.bay, h.back + (i + 1) * h.bay];
    for (const d of [-1, 1] as const) {
      const [wall, top] = [d * h.x, 0];
      face(
        b,
        s,
        'roof',
        [
          [wall, h.top, z0],
          [top, h.ridge, z0],
          [top, h.ridge, z1],
          [wall, h.top, z1],
        ],
        [grey(0.92), grey(0.5)],
        1,
      );
    }
  }
}

/** The far wall. */
function backWall(b: Builder, s: Stage, h: Hall): void {
  const z = h.back;
  // Above it the gable, in shade.
  const dark: Rgb = [0.4, 0.36, 0.52];
  plain(
    b,
    s,
    [
      [0, h.ridge, z],
      [0, h.ridge, z],
      [h.x, h.top, z],
      [-h.x, h.top, z],
    ],
    dark,
  );
  const [, , bw, bh] = BOXES.back;
  // The painted middle keeps its shape; the wall's stone runs on past it to the corners.
  const tall = h.top - h.floor;
  const half = Math.min(h.x, (tall * bw) / bh / 2);
  face(
    b,
    s,
    'back',
    [
      [-half, h.top, z],
      [half, h.top, z],
      [half, h.floor, z],
      [-half, h.floor, z],
    ],
    [grey(1.02), grey(1.02)],
    0.94,
  );
  for (const d of [-1, 1] as const)
    if (h.x > half + 1)
      plain(
        b,
        s,
        [
          [d * half, h.top, z],
          [d * h.x, h.top, z],
          [d * h.x, h.floor, z],
          [d * half, h.floor, z],
        ],
        [0.66, 0.6, 0.76],
        [0.56, 0.5, 0.66],
      );
}

/** One side wall, bay by bay, farthest first. */
function sideWall(b: Builder, s: Stage, h: Hall, d: -1 | 1): void {
  const bays = d < 0 ? HALL.left : HALL.right;
  const light = d < 0 ? COOL : WARM;
  bays.forEach((id, i) => {
    const [z0, z1] = [h.back + i * h.bay, h.back + (i + 1) * h.bay];
    const x = d * h.x;
    // The picture's left is the end the eye sees on the left.
    const [l, r] = d < 0 ? [z1, z0] : [z0, z1];
    face(
      b,
      s,
      id,
      [
        [x, h.top, l],
        [x, h.top, r],
        [x, h.floor, r],
        [x, h.floor, l],
      ],
      [light, light],
      0.9,
    );
    // Where the wall meets the floor it is dark.
    const w = h.bay * 0.12;
    plain(
      b,
      s,
      [
        [x, h.floor + 1, l],
        [x, h.floor + 1, r],
        [x - d * w, h.floor + 1, r],
        [x - d * w, h.floor + 1, l],
      ],
      INK,
      INK,
      0,
      0.3,
    );
  });
}

/** One column: the side that faces down the hall, and the painted front that faces the eye. */
function column(b: Builder, s: Stage, h: Hall, d: -1 | 1, i: number): void {
  const z = h.back + i * h.bay;
  const { wide: w, out } = h;
  const x0 = d * (h.x - out);
  const x1 = d * (h.x - out - w);
  const [l, r] = d < 0 ? [x0, x1] : [x1, x0];
  const deep = w * 0.9;
  blob(b, [(x0 + x1) / 2, h.floor, z + deep * 0.2], w * 1.15, w * 0.7, 0.42);
  // The side toward the middle of the hall: lit by the windows on the right, in shade on the left.
  const side = d < 0 ? SHADE : LIT;
  plain(
    b,
    s,
    [
      [x1, h.top, z - deep],
      [x1, h.top, z],
      [x1, h.floor, z],
      [x1, h.floor, z - deep],
    ],
    side,
    side.map((v) => v * 0.8),
  );
  const lit: readonly [Rgb, Rgb] =
    d < 0
      ? [grey(0.82), [0.98, 1, 1.12]]
      : [
          [1.1, 1.06, 1.08],
          [0.92, 0.82, 0.82],
        ];
  face(
    b,
    s,
    'column',
    [
      [l, h.top, z],
      [r, h.top, z],
      [r, h.floor, z],
      [l, h.floor, z],
    ],
    lit,
    0.94,
  );
}

/** The pointed arch that springs from one pair of columns to the other: a band of stone with an ink edge. */
function arch(b: Builder, s: Stage, h: Hall, i: number): void {
  const z = h.back + i * h.bay;
  const half = h.x - h.out;
  const thick = (h.ridge - h.top) * 0.2;
  const foot = h.top - (h.ridge - h.top) * 0.55;
  const n = 7;
  const at = (d: number, k: number, up: number): P3 => {
    // Each side is a bow from the column's head to the point over the middle.
    const x = Math.cos((k * Math.PI) / 2) ** 0.8;
    const y = Math.sin((k * Math.PI) / 2);
    return [d * half * x, foot + (h.ridge - foot - thick * 1.4) * y + up, z];
  };
  for (const d of [-1, 1])
    for (let k = 0; k < n; k++) {
      const [a, c] = [k / n, (k + 1) / n];
      const band = (lo: number, hi: number, rgb: Rgb): void =>
        plain(
          b,
          s,
          [at(d, a, hi), at(d, c, hi), at(d, c, lo), at(d, a, lo)],
          rgb,
          rgb.map((v) => v * 0.86),
        );
      band(-thick * 0.12, thick * 1.12, INK);
      const lit = d > 0 ? 0.92 : 0.76;
      band(0, thick, [0.78 * lit, 0.72 * lit, 0.88 * lit]);
    }
}

/** The far end of the hall, its two walls, the roof; and its columns and arches (`from` the i-th on), farthest first. */
export function hall(b: Builder, s: Stage): void {
  const h = hallOf(s);
  roof(b, s, h);
  backWall(b, s, h);
  sideWall(b, s, h, -1);
  sideWall(b, s, h, 1);
}

/** The arch and columns at the `i`-th joint of the walls (1 is the nearest to the far wall). */
export function rib(b: Builder, s: Stage, i: number): void {
  const h = hallOf(s);
  arch(b, s, h, i);
  column(b, s, h, -1, i);
  column(b, s, h, 1, i);
}
