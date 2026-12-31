/** The carriage as one geometry, farthest first: the wall of windows, the seats in the round, the laden rack, the carpet and the props. */

import type { BufferGeometry } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { Builder, blob, hazeAt, type Rgb } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { drawSet, drawSetProp, standing, type PropSetData } from '../propSet';
import {
  BAY,
  SEAT,
  SEAT_TINT,
  TRAIN_BOXES,
  TRAIN_CARPET,
  TRAIN_FLAT,
  TRAIN_SIZE,
  TRAIN_TALL,
  TRAIN_WIDE,
  type TrainProp,
} from './train.data';
import { baysOf, type Bays } from './trainRules';

const PROPS: PropSetData = {
  boxes: TRAIN_BOXES,
  size: TRAIN_SIZE,
  flat: TRAIN_FLAT,
  hangers: new Set<string>(),
};

/** One painted prop of a bay: `x` its middle and `y` its foot in bays, `out` how far it stands off the wall. */
function piece(b: Builder, s: Stage, bays: Bays, prop: TrainProp, x: number, y: number, high: number, out: number, flip = false): void {
  drawSetProp(PROPS, b, s, {
    prop,
    x: x,
    y: s.floorY + y * bays.unit,
    z: bays.z + out * bays.unit,
    h: high * bays.unit,
    flip,
    lit: 1,
    sway: 0,
  });
}

/** The wall: the painted bay over and over, its glass left open for the country behind. */
function wall(b: Builder, s: Stage, bays: Bays): void {
  const { unit, z } = bays;
  const left = (bays.at[0] ?? 0) - unit / 2;
  const n = bays.at.length;
  const top = s.eyeY + (s.height / 2 - s.eyeY) / seenAt(z / s.d) + s.d * 0.1;
  const p = (x: number, y: number, v: number, lit: number): number =>
    b.point([left + x * unit, s.floorY + y, z], x, v, [lit, lit, lit], 1, KIND.paint, 0, -1);
  const high = BAY.high * unit;
  // Above the picture (the ceiling) and below it (the skirting's foot) its last line runs on.
  b.quad(p(0, top - s.floorY + unit, 0.004, 0.8), p(n, top - s.floorY + unit, 0.004, 0.8), p(n, high, 0.004, 0.92), p(0, high, 0.004, 0.92));
  b.quad(p(0, high, 0, 1), p(n, high, 0, 1), p(n, 0, 1, 1), p(0, 0, 1, 1));
}

type Colour = (typeof SEAT.colours)[number];

/** A seat's side in the round: its painted end's outline run back to the wall, lit from above and hazed like the paint. `way` 1 faces right. */
function seatSide(b: Builder, s: Stage, bays: Bays, x: number, way: number, colour: Colour): void {
  const { unit, z } = bays;
  const near = z + SEAT.deep * unit;
  const haze = hazeAt(s, near / s.d);
  blob(b, [x + way * 0.11 * unit, s.floorY, z + SEAT.deep * 0.75 * unit], unit * 0.17, unit * 0.12, 0.4);
  SEAT.edge.slice(1).forEach((to, i) => {
    const from = SEAT.edge[i] ?? to;
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    // Up is lit, down is dark; the wooden foot is wood.
    const up = dx / (Math.hypot(dx, dy) || 1);
    const tint: Rgb = from[1] <= 0.07 && to[1] <= 0.07 ? SEAT_TINT.wood : SEAT_TINT[colour];
    const at = (q: readonly [number, number] | readonly number[], zz: number, k: number): number =>
      b.point([x + way * (q[0] ?? 0) * unit, s.floorY + (q[1] ?? 0) * unit, zz], 0, 0, tint.map((v) => Math.min(1, v * k * (0.84 + 0.2 * up))), 1, KIND.plain, haze, -1);
    b.quad(at(from, z, 0.8), at(to, z, 0.8), at(to, near, 1), at(from, near, 1));
  });
}

/** The whole still stage. `full` false leaves out the extra props. */
export function trainGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const bays = baysOf(s);
  const g = BAY.glass;
  const glassW = (g.x1 - g.x0) * bays.unit;
  // The still country, for a stage with no life on it; the moving one is laid over the same glass (`trainLife.ts`).
  for (const x of bays.at) {
    const [, , vw, vh] = TRAIN_BOXES.view;
    const high = Math.max(g.y1 - g.y0, ((glassW / bays.unit) * vh) / vw) + 0.02;
    piece(b, s, bays, 'view', x, (g.y0 + g.y1) / 2 - high / 2, high, 0);
  }
  wall(b, s, bays);
  lawn(b, s, { far: TRAIN_CARPET.far, tile: TRAIN_CARPET.tile });
  bays.at.forEach((x, i) => piece(b, s, bays, i % 2 ? 'rack_a' : 'rack_b', x, BAY.rack - 0.03, 0.29, 0.1));
  // Two seats a bay, facing each other over the table: every side in the round first, then every painted end, or one seat's back would cover its neighbour.
  const seats = bays.at.flatMap((x, i) => {
    const colour: Colour = SEAT.colours[i % SEAT.colours.length] ?? 'pink';
    return ([1, -1] as const).map((way) => ({ x: x - way * bays.unit * 0.5, way, colour }));
  });
  for (const q of seats) seatSide(b, s, bays, q.x, q.way, q.colour);
  for (const q of seats) piece(b, s, bays, `seat_${q.colour}`, q.x + q.way * SEAT.wide * 0.5 * bays.unit, 0, SEAT.high, SEAT.deep, q.way < 0);
  for (const x of bays.at) piece(b, s, bays, 'table', x, 0, 0.2, 0.16);
  const rows = (s.tall ? TRAIN_TALL : TRAIN_WIDE).filter((p) => full || !p.extra);
  drawSet(PROPS, b, s, rows.map((p) => standing(s, p)), bays.z);
  return b.done();
}
