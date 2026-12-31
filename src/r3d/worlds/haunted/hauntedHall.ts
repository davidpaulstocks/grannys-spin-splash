/** The Haunted House's hallway itself: the far wall, the papered bays leaning in down each side, the boarded ceiling and the cobwebs in its corners. */

import type { Stage } from '../../diorama/dioramaRules';
import { seenAt } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { atSeen } from '../../diorama/stageProps';
import { BOXES, HALL, WEBS } from './haunted.data';
import { face, grey, pick, plain, roomOf, uvOf, type Room } from './hauntedKit';

/** The left wall is in the stairs' shade and takes the moon; the right has the fire. */
const COOL: Rgb = [0.92, 1.0, 1.1];
const WARM: Rgb = [1.16, 1.04, 1.02];
const DARK: Rgb = [0.13, 0.09, 0.25];

function ceiling(b: Builder, s: Stage, r: Room): void {
  for (let i = 0; i < r.bays; i++) {
    const [z0, z1] = [r.back + i * r.bay, r.back + (i + 1) * r.bay];
    const lit = 0.86 - i * 0.12;
    face(
      b,
      s,
      'ceiling',
      [
        [-r.xTop, r.top, z0],
        [r.xTop, r.top, z0],
        [r.xTop, r.top, z1],
        [-r.xTop, r.top, z1],
      ],
      [grey(lit), grey(lit)],
    );
  }
}

/** The far wall: the painted middle keeps its shape, the paper runs on past it into the corners. */
function backWall(b: Builder, s: Stage, r: Room): void {
  const z = r.back;
  const [, , bw, bh] = BOXES.back;
  const half = Math.min(r.xTop, ((r.top - r.floor) * bw) / bh / 2);
  for (const d of [-1, 1] as const)
    if (r.x > half + 1)
      plain(
        b,
        s,
        [
          [d * half, r.top, z],
          [d * r.xTop, r.top, z],
          [d * r.x, r.floor, z],
          [d * half, r.floor, z],
        ],
        [0.42, 0.34, 0.62],
        [0.34, 0.3, 0.5],
      );
  face(
    b,
    s,
    'back',
    [
      [-half, r.top, z],
      [half, r.top, z],
      [half, r.floor, z],
      [-half, r.floor, z],
    ],
    [grey(1), grey(1)],
    0.94,
  );
}

/** One side wall, bay by bay, farthest first. */
function sideWall(b: Builder, s: Stage, r: Room, d: -1 | 1): void {
  const bays = d < 0 ? HALL.left : HALL.right;
  const light = d < 0 ? COOL : WARM;
  bays.forEach((id, i) => {
    const [z0, z1] = [r.back + i * r.bay, r.back + (i + 1) * r.bay];
    // The picture's left is the end the eye sees on the left.
    const [l, q] = d < 0 ? [z1, z0] : [z0, z1];
    face(
      b,
      s,
      id,
      [
        [d * r.xTop, r.top, l],
        [d * r.xTop, r.top, q],
        [d * r.x, r.floor, q],
        [d * r.x, r.floor, l],
      ],
      [light, light],
      0.9,
    );
    // Where the wall meets the floor it is dark.
    const w = r.bay * 0.13;
    const x = d * r.x;
    plain(
      b,
      s,
      [
        [x, r.floor + 1, l],
        [x, r.floor + 1, q],
        [x - d * w, r.floor + 1, q],
        [x - d * w, r.floor + 1, l],
      ],
      DARK,
      DARK,
      0,
      0.32,
    );
  });
}

export function hall(b: Builder, s: Stage): void {
  const r = roomOf(s);
  ceiling(b, s, r);
  backWall(b, s, r);
  sideWall(b, s, r, -1);
  sideWall(b, s, r, 1);
}

/** The cobwebs, slung in the corners and stirred by the draught. */
export function webs(b: Builder, s: Stage): void {
  const [u0, v0, u1, v1] = uvOf('web');
  for (const [x, y, z, h, flip] of pick(s, WEBS)) {
    const k = seenAt(z);
    const w = (h * s.height) / k / 2;
    const [cx, cy] = [(x * s.width) / 2 / k, atSeen(s, y, z)];
    const q = (dx: number, dy: number, u: number, v: number, sway: number): number =>
      b.point([cx + dx * w, cy + dy * w, z * s.d], flip ? u0 + u1 - u : u, v, grey(1), 0.8, KIND.prop, hazeAt(s, z) * 0.4, sway, x * 5);
    b.quad(q(-1, 1, u0, v0, 0), q(1, 1, u1, v0, 0), q(1, -1, u1, v1, 0.25), q(-1, -1, u0, v1, 0));
  }
}
