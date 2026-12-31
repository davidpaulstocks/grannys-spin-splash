/** The Car's still set as one geometry (farthest first): the lining, the dashboard with its dials, the carpet, the doors, the box between the seats, the two front seats as solids and the loose things. The glass is left open: the road is `carLife.ts`. Pure of Phaser and of the canvas. */

import type { BufferGeometry } from 'three';

import { FLOOR } from '../../diorama/diorama.data';
import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { Builder, blob, hazeAt, type Rgb } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { drawSet, standing, type PropSetData } from '../propSet';
import { CABIN, CARPET, CAR_BOXES, CAR_FLAT, CAR_SIZE, CAR_TALL, CAR_WIDE, CONSOLE, DASH, SEATS, type CarProp } from './car.data';

type V3 = readonly [number, number, number];
type Four = readonly [V3, V3, V3, V3];

const SET: PropSetData = { boxes: CAR_BOXES, size: CAR_SIZE, flat: CAR_FLAT, hangers: new Set<string>() };
const INSET = 5;
const pick = (s: Stage, v: { readonly tall: number; readonly wide: number }): number => (s.tall ? v.tall : v.wide);
const grey = (v: number): Rgb => [v, v, v];

/** The cabin's real lengths in one view. */
export interface Cabin {
  /** Half its width inside. */
  readonly half: number;
  readonly glassZ: number;
  readonly dashZ: number;
  /** The heights of the dashboard's top (the glass's foot) and of the roof. */
  readonly deckY: number;
  readonly roofY: number;
}

export function cabinOf(s: Stage): Cabin {
  const dash = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const k = seenAt(CABIN.glassZ);
  return {
    half: (s.width / 2) * pick(s, CABIN.half),
    glassZ: CABIN.glassZ * s.d,
    dashZ: dash * s.d,
    deckY: s.floorY + (s.height * pick(s, CABIN.dash)) / seenAt(dash),
    roofY: s.eyeY + (s.height * pick(s, CABIN.roof) - s.eyeY) / k,
  };
}

/** A plain colour on four corners (top left, top right, bottom right, bottom left): the first two take `rgb`, the last two `foot`. */
function plain(b: Builder, s: Stage, at: Four, rgb: Rgb, foot: Rgb = rgb, a = 1, aFoot = a): void {
  const p = at.map((q, i) => b.point(q, 0, 0, i < 2 ? rgb : foot, i < 2 ? a : aFoot, KIND.plain, hazeAt(s, q[2] / s.d) * 0.6, -0.001));
  b.quad(p[0] as number, p[1] as number, p[2] as number, p[3] as number);
}

/** A thing of the atlas on four corners. */
function face(b: Builder, s: Stage, id: CarProp, at: Four, top: Rgb, foot: Rgb = top): void {
  const [x, y, w, h] = CAR_BOXES[id];
  const u = [(x + INSET) / CAR_SIZE.w, (x + w - INSET) / CAR_SIZE.w];
  const v = [(y + INSET) / CAR_SIZE.h, (y + h - INSET) / CAR_SIZE.h];
  const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
  const p = at.map((q, i) => b.point(q, u[uvs[i]?.[0] ?? 0] ?? 0, v[uvs[i]?.[1] ?? 0] ?? 0, i < 2 ? top : foot, 1, KIND.prop, hazeAt(s, q[2] / s.d) * 0.6, -0.001));
  b.quad(p[0] as number, p[1] as number, p[2] as number, p[3] as number);
}
const upright = (x: number, y: number, z: number, w: number, h: number): Four => [
  [x - w / 2, y + h, z],
  [x + w / 2, y + h, z],
  [x + w / 2, y, z],
  [x - w / 2, y, z],
];

/** The lining of the roof, from the glass to over the eye. */
function roof(b: Builder, s: Stage, c: Cabin): void {
  const tile = s.height * 0.9;
  const p = (x: number, z: number, v: number, lit: number): number =>
    b.point([x, c.roofY, z], x / tile + 0.5, v, [lit, lit, lit * 0.98], 1, KIND.paint, 0, -1);
  b.quad(p(-c.half, c.glassZ, 0.04, 1.06), p(c.half, c.glassZ, 0.04, 1.06), p(c.half, 0, 0.44, 0.66), p(-c.half, 0, 0.44, 0.66));
}

/** The dashboard: its top running up to the glass, the padded front, the dark well at its foot, and what is set in it. */
function dash(b: Builder, s: Stage, c: Cabin): void {
  const h = c.deckY - s.floorY;
  const lip = c.dashZ - 0.02 * s.d;
  const w = c.half;
  plain(b, s, [[-w, c.deckY, c.glassZ], [w, c.deckY, c.glassZ], [w, c.deckY, lip], [-w, c.deckY, lip]], [0.36, 0.42, 0.68], [0.52, 0.6, 0.86]);
  plain(b, s, [[-w, c.deckY, lip], [w, c.deckY, lip], [w, c.deckY - h * 0.03, c.dashZ], [-w, c.deckY - h * 0.03, c.dashZ]], [0.8, 0.84, 1]);
  const tile = h * 7;
  const cols = 8;
  const row = (y: number, v: number, lit: number): number[] =>
    [...Array(cols + 1).keys()].map((i) => {
      const x = (i / cols) * 2 - 1;
      const l = lit * (1.12 - 0.3 * x * x);
      return b.point([x * w, y, c.dashZ], (x * w) / tile, v, [l, l, l], 1, KIND.paint, 0, -1);
    });
  const top = row(c.deckY - h * 0.03, 0.505, 1.04);
  const foot = row(s.floorY + h * CABIN.well, 0.985, 0.92);
  for (let i = 0; i < cols; i++) b.quad(top[i] ?? 0, top[i + 1] ?? 0, foot[i + 1] ?? 0, foot[i] ?? 0);
  plain(b, s, [[-w, s.floorY + h * CABIN.well, c.dashZ], [w, s.floorY + h * CABIN.well, c.dashZ], [w, s.floorY, c.dashZ], [-w, s.floorY, c.dashZ]], [0.2, 0.18, 0.34], [0.13, 0.11, 0.24]);
  const k = seenAt(c.dashZ / s.d);
  for (const d of DASH) {
    const [, , bw, bh] = CAR_BOXES[d.prop];
    const dh = h * d.h;
    face(b, s, d.prop, upright((d.x * s.width) / 2 / k, s.floorY + h * d.y - dh / 2, c.dashZ, (dh * bw) / bh, dh), grey(1.06), grey(0.98));
  }
}

/** The shade the dashboard throws on the carpet at its foot. */
function footwell(b: Builder, s: Stage, c: Cabin): void {
  const y = s.floorY + 0.5;
  const z = c.dashZ + 0.34 * s.d;
  plain(b, s, [[-c.half, y, c.dashZ], [c.half, y, c.dashZ], [c.half, y, z], [-c.half, y, z]], [0.14, 0.1, 0.28], [0.14, 0.1, 0.28], 0.62, 0);
}

/** One door, from the glass to beside the eye: a kick plate, a coral panel under its arm rest, and the light of its window. */
function door(b: Builder, s: Stage, c: Cabin, side: 1 | -1): void {
  const x = side * c.half;
  const H = c.roofY - s.floorY;
  const near = 0.1 * s.d;
  const band = (a: number, z: number, y0: number, y1: number, rgb: Rgb, foot: Rgb = rgb): void =>
    plain(b, s, [[x, s.floorY + H * y1, a], [x, s.floorY + H * y1, z], [x, s.floorY + H * y0, z], [x, s.floorY + H * y0, a]], rgb, foot);
  band(c.glassZ, near, 0, 0.13, [0.3, 0.3, 0.52], [0.2, 0.18, 0.36]);
  band(c.glassZ, near, 0.13, 0.4, [0.9, 0.5, 0.36], [0.74, 0.36, 0.3]);
  band(c.glassZ, near, 0.4, 0.45, [1, 0.92, 0.76], [0.86, 0.72, 0.56]);
  band(c.glassZ, near, 0.45, 0.93, [0.74, 0.86, 0.98], [1, 0.9, 0.7]);
  band(c.glassZ, near, 0.93, 1.02, [0.95, 0.84, 0.66], [0.8, 0.66, 0.5]);
  // The posts between the windows.
  for (const z of [c.glassZ, -1.25 * s.d]) band(z, z + 0.16 * s.d, 0.42, 1, [0.9, 0.78, 0.6], [0.72, 0.56, 0.44]);
}

/** A solid: its shadow, the side that faces the middle, its top and its painted front. `bare` is the part of the picture above the solid (a headrest). */
function solid(b: Builder, s: Stage, id: CarProp, x: number, z: number, h: number, deep: number, bare: number, side: Rgb, top: Rgb): void {
  const [, , bw, bh] = CAR_BOXES[id];
  const w = (h * bw) / bh;
  const y = s.floorY;
  const up = y + h * (1 - bare);
  const inner = x - Math.sign(x || 1) * w * 0.44;
  const back = z - deep;
  blob(b, [x, y, z - deep * 0.3], w * 0.8, deep * 0.8 + h * 0.1, 0.5);
  plain(b, s, [[inner, up, back], [inner, up, z], [inner, y, z], [inner, y, back]], side, [side[0] ?? 0, side[1] ?? 0, side[2] ?? 0].map((v) => v * 0.68));
  plain(b, s, [[x - w * 0.44, up, back], [x + w * 0.44, up, back], [x + w * 0.44, up, z], [x - w * 0.44, up, z]], top);
  face(b, s, id, upright(x, y, z, w, h), grey(1.04), grey(0.9));
}

function seats(b: Builder, s: Stage): void {
  const k = seenAt(SEATS.z);
  const h = (s.height * pick(s, SEATS.h)) / k;
  const x = (pick(s, SEATS.x) * s.width) / 2 / k;
  for (const [id, d] of [['seat_l', -1], ['seat_r', 1]] as const)
    solid(b, s, id, d * x, SEATS.z * s.d, h, h * SEATS.deep, SEATS.head, [0.66, 0.34, 0.28], [0.98, 0.66, 0.46]);
}

/** The box between the seats, running to the dashboard, and the gear stick on it. */
function consoleBox(b: Builder, s: Stage): void {
  const k = seenAt(CONSOLE.z);
  const h = (s.height * pick(s, CONSOLE.h)) / k;
  const x = (CONSOLE.x * s.width) / 2 / k;
  const z = CONSOLE.z * s.d;
  const deep = z - CONSOLE.from * s.d;
  solid(b, s, 'console', x, z, h, deep, 0, [0.28, 0.34, 0.58], [0.5, 0.58, 0.86]);
  const [, , gw, gh] = CAR_BOXES.gear;
  const tall = h * CONSOLE.gear;
  face(b, s, 'gear', upright(x, s.floorY + h, z - deep * 0.45, (tall * gw) / gh, tall), grey(1.04), grey(0.94));
}

/** The whole still stage. `full` false leaves out the extra things. */
export function carGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const c = cabinOf(s);
  // The open air behind the glass: what shows until the road is there.
  plain(b, s, [[-c.half, c.roofY, c.glassZ], [c.half, c.roofY, c.glassZ], [c.half, c.deckY, c.glassZ], [-c.half, c.deckY, c.glassZ]], [0.72, 0.84, 0.94], [0.98, 0.88, 0.62]);
  roof(b, s, c);
  dash(b, s, c);
  lawn(b, s, { far: FLOOR.fence, tile: CARPET.tile });
  footwell(b, s, c);
  door(b, s, c, -1);
  door(b, s, c, 1);
  consoleBox(b, s);
  seats(b, s);
  const props = (s.tall ? CAR_TALL : CAR_WIDE).filter((p) => full || !p.extra).map((p) => standing(s, p));
  drawSet(SET, b, s, props, SEATS.z * s.d);
  return b.done();
}
