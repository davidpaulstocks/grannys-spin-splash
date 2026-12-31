/** What lies and hangs in the Castle's hall: the throne on its dais, the carpet, the windows' light on the flags, the bunting and the chandeliers. */

import type { Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { atSeen } from '../../diorama/stageProps';
import { seenAt } from '../../diorama/dioramaRules';
import { BOXES, CARPET, DAIS, HUNG, POOLS } from './castle.data';
import { face, grey, hallOf, pick, plain, uvOf } from './castleKit';

/** The left wall is behind its own windows' light, so it is cool; the right wall has the torches and takes the windows' light on its face. */

/** Where the throne's foot is, and its height. */
export function throneAt(s: Stage): {
  readonly y: number;
  readonly z: number;
  readonly h: number;
  readonly out: number;
} {
  const h = hallOf(s);
  const step = pick(s, DAIS.step) * s.height;
  const tread = DAIS.tread * s.height;
  return {
    y: h.floor + step * DAIS.steps,
    z: h.back + tread * 0.9,
    h: pick(s, DAIS.throne) * s.height,
    out: h.back + tread * (DAIS.steps + 0.6),
  };
}

/** Three steps and the throne on them. */
export function dais(b: Builder, s: Stage): void {
  const h = hallOf(s);
  const step = pick(s, DAIS.step) * s.height;
  const tread = DAIS.tread * s.height;
  const n = DAIS.steps;
  for (let i = 0; i < n; i++) {
    // The top step is the narrowest and the farthest back.
    const half = pick(s, DAIS.half) * s.height * (1 + (n - 1 - i) * 0.16);
    const front = h.back + tread * (n - i + 0.6);
    const y = h.floor + step * (i + 1);
    if (i === 0) blob(b, [0, h.floor, front], half * 1.2, tread * 0.7, 0.4);
    plain(
      b,
      s,
      [
        [-half, y, h.back],
        [half, y, h.back],
        [half, y, front],
        [-half, y, front],
      ],
      [0.7, 0.64, 0.78],
      [0.92, 0.86, 0.94],
    );
    face(
      b,
      s,
      'step',
      [
        [-half, y, front],
        [half, y, front],
        [half, y - step, front],
        [-half, y - step, front],
      ],
      [grey(1), grey(1)],
      0.92,
    );
  }
  const t = throneAt(s);
  const [, , bw, bh] = BOXES.throne;
  const w = (t.h * bw) / bh / 2;
  blob(b, [0, t.y + 1, t.z + w * 0.1], w * 1.2, w * 0.5, 0.45);
  face(
    b,
    s,
    'throne',
    [
      [-w, t.y + t.h, t.z],
      [w, t.y + t.h, t.z],
      [w, t.y, t.z],
      [-w, t.y, t.z],
    ],
    [grey(1.06), grey(1.02)],
    1,
    0.4,
  );
}

/** The carpet: down the steps and on to the eye. */
export function carpet(b: Builder, s: Stage): void {
  const h = hallOf(s);
  const half = (pick(s, CARPET.half) * s.width) / 2;
  const from = h.back + DAIS.tread * s.height * (DAIS.steps + 0.6);
  const to = CARPET.near * s.d;
  const [u0, v0, u1, v1] = uvOf('carpet');
  const p = (x: number, y: number, z: number, u: number, v: number, lit: number): number =>
    b.point([x, y, z], u, v, grey(lit), 1, KIND.prop, hazeAt(s, z / s.d) * 0.5, -1);
  const row = (
    y0: number,
    z0: number,
    y1: number,
    z1: number,
    lit: number,
    va = v0,
    vb = v1,
  ): void =>
    b.quad(
      p(-half, y0, z0, u0, va, lit),
      p(half, y0, z0, u1, va, lit),
      p(half, y1, z1, u1, vb, lit),
      p(-half, y1, z1, u0, vb, lit),
    );
  const n = CARPET.rows;
  for (let i = 0; i < n; i++)
    row(
      h.floor + 1,
      from + ((to - from) * i) / n,
      h.floor + 1,
      from + ((to - from) * (i + 1)) / n,
      1.06 - 0.025 * i,
    );
}

/** The window's colours lying on the flags. */
export function pools(b: Builder, s: Stage): void {
  const [u0, v0, u1, v1] = uvOf('pool');
  for (const [x, z, h] of pick(s, POOLS)) {
    const k = seenAt(z);
    const w = (h * s.height * 1.5) / k / 2;
    const cx = (x * s.width) / 2 / k;
    const deep = w * 0.9;
    const p = (dx: number, dz: number, u: number, v: number): number =>
      b.point(
        [cx + dx * w + dz * w * 0.5, s.floorY + 2, z * s.d + dz * deep],
        u,
        v,
        [1.15, 1.15, 1.15],
        0.9,
        KIND.prop,
        0,
        -1,
      );
    b.quad(p(-1, -1, u0, v0), p(1, -1, u1, v0), p(1, 1, u1, v1), p(-1, 1, u0, v1));
  }
}

/** What hangs from the roof: held at its top edge, moved by the draught at its foot. */
export function hung(b: Builder, s: Stage): void {
  for (const p of pick(s, HUNG)) {
    const k = seenAt(p.z);
    const h = (p.h * s.height) / k;
    const [, , bw, bh] = BOXES[p.prop];
    const w = (h * bw) / bh / 2;
    const [u0, v0, u1, v1] = uvOf(p.prop);
    const [x, y] = [(p.x * s.width) / 2 / k, atSeen(s, p.y, p.z)];
    const q = (dx: number, dy: number, u: number, v: number, sway: number): number =>
      b.point(
        [x + dx, y + dy, p.z * s.d],
        u,
        v,
        grey(1),
        1,
        KIND.prop,
        hazeAt(s, p.z) * 0.5,
        sway,
        p.x * 5,
      );
    b.quad(
      q(-w, 0, u0, v0, 0),
      q(w, 0, u1, v0, 0),
      q(w, -h, u1, v1, p.sway),
      q(-w, -h, u0, v1, p.sway),
    );
  }
}
