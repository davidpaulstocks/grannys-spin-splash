/** The Bowling Alley's still set as one geometry (farthest first): the wall and its neon, the pits with their pins and masking panels, the lanes running to them with sunk gutters and raised caps, the posts, and the solid furniture on the approach. Pure of Phaser and of the canvas. */

import type { BufferGeometry } from 'three';

import { pastView, seenAt, slideReach, type Stage } from '../../diorama/dioramaRules';
import { Builder, blob, hazeAt, type Rgb } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { atSeen } from '../../diorama/stageProps';
import { drawSet, standing, type PropSetData } from '../propSet';
import {
  BOARDS, BOWL_BOXES, BOWL_FLAT, BOWL_HANGERS, BOWL_SIZE, BOWL_TALL, BOWL_WIDE, LANES, LIVE_LANE, NEON, PITS, POSTS, SHINES, SOLIDS, TEN_PINS, WALL,
  type BowlProp,
} from './bowling.data';

const INSET = 7;
type V3 = readonly [number, number, number];

const SET: PropSetData = { boxes: BOWL_BOXES, size: BOWL_SIZE, flat: BOWL_FLAT, hangers: BOWL_HANGERS };
const pick = (s: Stage, v: { readonly tall: number; readonly wide: number }): number => (s.tall ? v.tall : v.wide);
const grey = (v: number): Rgb => [v, v, v];

/** Where the lanes lie: real lengths on the stage. */
export interface Alley {
  readonly pitch: number;
  readonly board: number;
  /** The pins' depth and the foul line's (real, negative behind the play plane). */
  readonly back: number;
  readonly foul: number;
  /** Lanes either side of the middle one. */
  readonly sides: number;
  readonly pinH: number;
}

export function alleyOf(s: Stage): Alley {
  const back = pick(s, LANES.back);
  const pitch = s.width * pick(s, LANES.pitch);
  const half = s.width / 2 / seenAt(back) + s.d * slideReach() * Math.max(1.3, -back * 1.05);
  return { pitch, board: pitch * LANES.board, back: back * s.d, foul: LANES.foul * s.d, sides: Math.ceil(half / pitch), pinH: pitch * PITS.pin };
}

/** Where pin `i` of the lane at `x` stands. */
export function pinAt(s: Stage, a: Alley, x: number, i: number): V3 {
  const [px, pz] = TEN_PINS[i] ?? [0, 0];
  return [x + px * a.board, s.floorY, a.back - (0.1 + pz * 0.75) * PITS.deep * s.d];
}

/** The corners of a box of the atlas, inset. */
function uv(id: BowlProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOWL_BOXES[id];
  return [(x + INSET) / BOWL_SIZE.w, (y + INSET) / BOWL_SIZE.h, (x + w - INSET) / BOWL_SIZE.w, (y + h - INSET) / BOWL_SIZE.h];
}

/** A picture on four corners (top left, top right, bottom right, bottom left), lit `top` above and `foot` below. */
function face(b: Builder, s: Stage, id: BowlProp, at: readonly [V3, V3, V3, V3], top: Rgb, foot: Rgb = top, haze = 1): void {
  const [u0, v0, u1, v1] = uv(id);
  const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
  const p = at.map((q, i) => b.point(q, uvs[i]?.[0] ?? 0, uvs[i]?.[1] ?? 0, i < 2 ? top : foot, 1, KIND.prop, hazeAt(s, q[2] / s.d) * haze, -0.001));
  b.quad(p[0] as number, p[1] as number, p[2] as number, p[3] as number);
}

/** A plain colour on four corners. */
function plain(b: Builder, s: Stage, at: readonly [V3, V3, V3, V3], rgb: Rgb, near: Rgb = rgb): void {
  const p = at.map((q, i) => b.point(q, 0, 0, i < 2 ? rgb : near, 1, KIND.plain, hazeAt(s, q[2] / s.d), -0.001));
  b.quad(p[0] as number, p[1] as number, p[2] as number, p[3] as number);
}

/** The wall from beyond the top to the floor: teal panels to a coral band, slatted wood under it. */
function wall(b: Builder, s: Stage): void {
  const z = WALL.z;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * pastView(z, 0.4);
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.12;
  const low = s.floorY - s.d * 0.1;
  const band = s.floorY + (s.height * 0.12) / k;
  const tile = s.height * 1.1;
  const cols = 6;
  const row = (y: number, v: number, lit: number): number[] =>
    [...Array(cols + 1).keys()].map((c) => {
      const x = (c / cols) * 2 - 1;
      const l = lit * (1.08 - 0.42 * x * x);
      return b.point([x * w, y, z * s.d], (x * w) / tile, v, [l, l, l * 1.02], 1, KIND.paint, 0, -1);
    });
  const rows = [row(top, -0.55, 0.5), row(band + (top - band) * 0.45, 0.2, 0.86), row(band, 0.745, 1.02), row(low, 0.99, 0.8)];
  for (let r = 0; r + 1 < rows.length; r++)
    for (let c = 0; c < cols; c++) b.quad(rows[r]?.[c] ?? 0, rows[r]?.[c + 1] ?? 0, rows[r + 1]?.[c + 1] ?? 0, rows[r + 1]?.[c] ?? 0);
}

/** The neon, hung a little proud of the wall. */
function neon(b: Builder, s: Stage): void {
  const z = WALL.z + 0.06;
  const k = seenAt(z);
  for (const n of NEON) {
    const [, , bw, bh] = BOWL_BOXES[n.prop];
    const h = (s.height * pick(s, n.h)) / k;
    const w = (h * bw) / bh;
    const x = (n.x * s.width) / 2 / k;
    const y = atSeen(s, pick(s, n.y) * 2, z);
    const c = Math.cos(n.turn);
    const q = Math.sin(n.turn);
    const p = (dx: number, dy: number): V3 => [x + (dx * c - dy * q), y + dx * q + dy * c, z * s.d];
    face(b, s, n.prop, [p(-w / 2, h / 2), p(w / 2, h / 2), p(w / 2, -h / 2), p(-w / 2, -h / 2)], grey(1.12), grey(1.12), 0);
  }
}

const MASKS: readonly BowlProp[] = ['mask_a', 'mask_b', 'mask_c'];

/** One lane's end: the pit's back and sides, its ten pins, the divider, and the masking panel standing out over it. */
function pitOf(b: Builder, s: Stage, a: Alley, i: number, x: number): void {
  const deep = PITS.deep * s.d;
  const h = a.pitch * PITS.h;
  const w = a.pitch / 2;
  const y = s.floorY;
  const zb = a.back - deep;
  face(b, s, 'pit', [[x - w, y + h, zb], [x + w, y + h, zb], [x + w, y, zb], [x - w, y, zb]], grey(1));
  const side: Rgb = [0.3, 0.22, 0.42];
  const jamb = a.pitch * 0.06;
  for (const d of [-1, 1] as const) {
    const xi = x + d * (w - jamb);
    plain(b, s, [[xi, y + h, zb], [xi, y + h, a.back], [xi, y, a.back], [xi, y, zb]], side);
  }
  if (i !== LIVE_LANE)
    for (let k = 0; k < TEN_PINS.length; k++) {
      const [px, py, pz] = pinAt(s, a, x, k);
      const pw = (a.pinH * 96) / 214 / 2;
      face(b, s, 'pin', [[px - pw, py + a.pinH, pz], [px + pw, py + a.pinH, pz], [px + pw, py, pz], [px - pw, py, pz]], grey(1.02), grey(0.92), 0.5);
    }
  // The divider's front, wood with a lit edge.
  for (const d of [-1, 1] as const) {
    const x0 = x + d * w;
    const x1 = x + d * (w - jamb);
    plain(b, s, [[x0, y + h, a.back], [x1, y + h, a.back], [x1, y, a.back], [x0, y, a.back]], [0.72, 0.42, 0.3], [0.5, 0.29, 0.26]);
  }
  const zm = a.back + PITS.maskZ * s.d;
  const mh = a.pitch * PITS.mask;
  plain(b, s, [[x - w, y + h, a.back], [x + w, y + h, a.back], [x + w, y + h, zm], [x - w, y + h, zm]], [0.36, 0.2, 0.3], [0.95, 0.72, 0.5]);
  face(b, s, MASKS[(i + 30) % 3] as BowlProp, [[x - w, y + h + mh, zm], [x + w, y + h + mh, zm], [x + w, y + h, zm], [x - w, y + h, zm]], grey(1.04), grey(1.08), 0.6);
  plain(b, s, [[x - w, y + h + mh, a.back], [x + w, y + h + mh, a.back], [x + w, y + h + mh, zm], [x - w, y + h + mh, zm]], [0.9, 0.55, 0.46]);
}

/** One lane from the pins to the foul line: sunk gutters, the board (in strips, so that the air thickens along it), and a raised cap on its right. */
function laneOf(b: Builder, s: Stage, a: Alley, i: number, x: number): void {
  const y = s.floorY + 1;
  const half = a.board / 2;
  const g = a.pitch * LANES.gutter;
  const near = a.foul;
  const far = a.back + 2;
  const tint = LANES.tints[Math.abs(i) % LANES.tints.length] ?? [1, 1, 1];
  const [u0, v0, u1, v1] = uv('lane');
  const n = LANES.rows;
  for (const d of [-1, 1] as const) {
    // A gutter is a dark trough: its inner wall in shade, its floor catching a line of light.
    const e = x + d * half;
    plain(b, s, [[e, y, far], [e + d * g, y, far], [e + d * g, y, near], [e, y, near]], [0.24, 0.2, 0.36], [0.3, 0.22, 0.34]);
    plain(b, s, [[e + d * g * 0.52, y, far], [e + d * g * 0.7, y, far], [e + d * g * 0.7, y, near], [e + d * g * 0.52, y, near]], [0.44, 0.44, 0.58], [0.56, 0.5, 0.6]);
  }
  let last: readonly [number, number] | null = null;
  for (let r = 0; r <= n; r++) {
    // Rows closer together toward the pins.
    const t = (r / n) ** 0.8;
    const z = far + (near - far) * t;
    const lit = 0.92 + 0.12 * t;
    const rgb = tint.map((v) => v * lit);
    const u = u0 + (u1 - u0) * t;
    const p = (dx: number, v: number): number => b.point([x + dx, y, z], u, v, rgb, 1, KIND.prop, hazeAt(s, z / s.d) * 0.8, 0, 0);
    const now = [p(-half, v0), p(half, v1)] as const;
    if (last) b.quad(last[0], last[1], now[1], now[0]);
    last = now;
  }
  // The cap between this lane and the next: a top, and the side that faces the middle.
  const c0 = x + half + g;
  const c1 = x + a.pitch - half - g;
  const up = y + a.pitch * LANES.cap;
  const inner = x + a.pitch / 2 > 0 ? c0 : c1;
  plain(b, s, [[inner, up, far], [inner, up, near], [inner, y, near], [inner, y, far]], [0.5, 0.28, 0.24]);
  plain(b, s, [[c0, up, far], [c1, up, far], [c1, up, near], [c0, up, near]], [0.78, 0.5, 0.36], [0.92, 0.62, 0.42]);
  plain(b, s, [[c0, up, near], [c1, up, near], [c1, y, near], [c0, y, near]], [0.62, 0.36, 0.28], [0.42, 0.24, 0.24]);
}

/** The foul line: a dark inlay with a coral edge across all the lanes. */
function foulLine(b: Builder, s: Stage, a: Alley): void {
  const w = (a.sides + 1) * a.pitch;
  const strip = (z0: number, z1: number, rgb: Rgb): void =>
    plain(b, s, [[-w, s.floorY + 1, z0 * s.d], [w, s.floorY + 1, z0 * s.d], [w, s.floorY + 1, z1 * s.d], [-w, s.floorY + 1, z1 * s.d]], rgb);
  strip(LANES.foul - 0.002, LANES.foul + 0.022, [0.2, 0.17, 0.32]);
  strip(LANES.foul + 0.022, LANES.foul + 0.03, [0.95, 0.5, 0.42]);
}

/** The neon's shine lying on the polished boards, brightest at the foul line. */
function shines(b: Builder, s: Stage): void {
  const z0 = LANES.foul + 0.03;
  const z1 = 0.4;
  for (const [x, w, rgb, a] of SHINES) {
    const p = (z: number, d: number, v: number): number => {
      const k = seenAt(z);
      return b.point([((x + d * w * (1 + v * 0.2)) * s.width) / 2 / k, s.floorY + 1, z * s.d], d, v, rgb, a, KIND.ray, 0, 0, x * 5);
    };
    for (const [l, r] of [[-1, 0], [0, 1]] as const) b.quad(p(z0, l, 1), p(z0, r, 1), p(z1, r, 0), p(z1, l, 0));
  }
}

/** The timber posts, floor to roof, with the side that faces the middle in shade. */
function posts(b: Builder, s: Stage): void {
  const z = POSTS.z;
  const k = seenAt(z);
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const w = (s.width * pick(s, POSTS.w)) / k;
  for (const d of [-1, 1] as const) {
    const x = (d * pick(s, POSTS.x) * s.width) / 2 / k;
    const zf = z * s.d;
    const inner = x - (d * w) / 2;
    blob(b, [x, s.floorY, zf], w * 1.1, w * 0.4, 0.4);
    plain(b, s, [[inner - d * 1, top, zf], [inner, top, zf - w * 0.9], [inner, s.floorY, zf - w * 0.9], [inner - d * 1, s.floorY, zf]], [0.38, 0.24, 0.24]);
    face(b, s, 'post', [[x - w / 2, top, zf], [x + w / 2, top, zf], [x + w / 2, s.floorY, zf], [x - w / 2, s.floorY, zf]], grey(0.7), grey(1.02));
  }
}

/** A solid of the furniture: its shadow, the side that faces the middle, its top and its painted front. */
function solid(b: Builder, s: Stage, id: BowlProp, x: number, y: number, z: number, h: number, deep: number, side: Rgb, top: Rgb): number {
  const [, , bw, bh] = BOWL_BOXES[id];
  const w = (h * bw) / bh;
  const d = x > 0 ? -1 : 1;
  const inner = x + (d * w) / 2;
  const zb = z - deep;
  blob(b, [x, s.floorY, z - deep * 0.3], w * 0.8, deep * 0.9 + h * 0.12, 0.42);
  plain(b, s, [[inner, y + h, zb], [inner, y + h, z], [inner, y, z], [inner, y, zb]], side);
  plain(b, s, [[x - w / 2, y + h, zb], [x + w / 2, y + h, zb], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], top);
  face(b, s, id, [[x - w / 2, y + h, z], [x + w / 2, y + h, z], [x + w / 2, y, z], [x - w / 2, y, z]], grey(1), grey(0.92));
  return w;
}

/** The shoe rack, and the feeder with its rail of balls coming toward the eye. */
function furniture(b: Builder, s: Stage): void {
  const at = (o: { readonly x: { tall: number; wide: number }; readonly z: number; readonly h: { tall: number; wide: number } }): readonly [number, number, number] => {
    const k = seenAt(o.z);
    return [(pick(s, o.x) * s.width) / 2 / k, o.z * s.d, (s.height * pick(s, o.h)) / k];
  };
  const [fx, fz, fh] = at(SOLIDS.feeder);
  const fw = solid(b, s, 'feeder', fx, s.floorY, fz, fh, fh * SOLIDS.feeder.deep, [0.6, 0.54, 0.6], [1, 0.93, 0.84]);
  const r = fh * 0.24;
  const rail = fz + r * 2 * (SOLIDS.balls.length + 0.4);
  const y = s.floorY + fh * 0.3;
  blob(b, [fx, s.floorY, (fz + rail) / 2], fw * 0.6, (rail - fz) * 0.6, 0.4);
  for (const d of [-1, 1] as const) {
    const x = fx + d * r * 0.72;
    plain(b, s, [[x - 4, y, fz], [x + 4, y, fz], [x + 4, y, rail], [x - 4, y, rail]], [0.42, 0.46, 0.6], [0.56, 0.6, 0.74]);
    plain(b, s, [[x - 4, y, rail], [x + 4, y, rail], [x + 4, s.floorY, rail], [x - 4, s.floorY, rail]], [0.42, 0.46, 0.6], [0.3, 0.32, 0.46]);
  }
  SOLIDS.balls.forEach((id, i) => {
    const z = fz + r * (1.2 + i * 2.05);
    face(b, s, id, [[fx - r, y + r * 1.85, z], [fx + r, y + r * 1.85, z], [fx + r, y - r * 0.15, z], [fx - r, y - r * 0.15, z]], grey(1.02), grey(0.94));
  });
  const [rx, rz, rh] = at(SOLIDS.rack);
  solid(b, s, 'rack', rx, s.floorY, rz, rh, rh * SOLIDS.rack.deep, [0.52, 0.32, 0.26], [0.95, 0.68, 0.45]);
  const th = rh * 0.16;
  face(b, s, 'towel', [[rx - th, s.floorY + rh + th, rz - 4], [rx + th * 0.9, s.floorY + rh + th, rz - 4], [rx + th * 0.9, s.floorY + rh, rz - 4], [rx - th, s.floorY + rh, rz - 4]], grey(1));
}

/** The whole still stage. `full` false leaves out the extra things. */
export function bowlGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const a = alleyOf(s);
  wall(b, s);
  neon(b, s);
  // The bed under every lane, so that no wall shows between them.
  const w = (a.sides + 1) * a.pitch;
  plain(b, s, [[-w, s.floorY, a.back - PITS.deep * s.d], [w, s.floorY, a.back - PITS.deep * s.d], [w, s.floorY, a.foul], [-w, s.floorY, a.foul]], [0.4, 0.26, 0.32]);
  // From the sides in, so that a cap nearer the middle covers what is behind it.
  const order = [...Array(a.sides * 2 + 1).keys()].map((i) => i - a.sides).sort((p, q) => Math.abs(q) - Math.abs(p));
  for (const i of order) pitOf(b, s, a, i, i * a.pitch);
  for (const i of order) laneOf(b, s, a, i, i * a.pitch);
  posts(b, s);
  lawn(b, s, { far: { tall: BOARDS.far, wide: BOARDS.far }, tile: pick(s, BOARDS.tile) });
  foulLine(b, s, a);
  if (full) shines(b, s);
  furniture(b, s);
  const props = (s.tall ? BOWL_TALL : BOWL_WIDE).filter((p) => full || !p.extra).map((p) => standing(s, p));
  drawSet(SET, b, s, props, LANES.foul * s.d);
  return b.done();
}
