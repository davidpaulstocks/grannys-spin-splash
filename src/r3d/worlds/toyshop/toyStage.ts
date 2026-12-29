/** The Toy Shop's stage: the wall, the floor, the shelf wall and the painted props stood up as one geometry (farthest first), through the Garden's own builder and material. */

import type { BufferGeometry } from 'three';

import { LOW_POWER } from '../../../config';
import { AIR, EYE, FLOOR } from '../../diorama/diorama.data';
import { seenAt, standAt, type Stage, type Stand } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, WHITE, blob, hazeAt } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { bakeFloor, bakeToyAtlas, bakeWall } from './toyBake';
import {
  TOY_AIR,
  TOY_BOXES,
  TOY_FLAT,
  TOY_SHELVES,
  TOY_SIZE,
  TOY_TALL,
  TOY_WALL,
  TOY_WIDE,
  type ToyPlace,
  type ToyProp,
} from './toyshop.data';

/** The inset that keeps a neighbour's colour out of a prop's edge pixels. */
const INSET = 1.5;
const HANGERS: ReadonlySet<ToyProp> = new Set<ToyProp>(['bunting', 'lights', 'mobile']);

interface Standing extends Stand {
  readonly prop: ToyProp;
  readonly flip: boolean;
  readonly lit: number;
  readonly sway: number;
}

const standing = (s: Stage, p: ToyPlace): Standing => ({
  ...standAt(s, p),
  prop: p.prop,
  flip: !!p.flip,
  lit: p.lit ?? 1,
  sway: p.sway ?? 0,
});

/** The wall: paper over a wooden dado, from beyond the top to below the floor. */
function wall(b: Builder, s: Stage): void {
  const z = -2.2;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * 0.3;
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.4;
  const dado = s.floorY + s.height * 0.07 / k;
  const tile = s.height * 1.1;
  const p = (x: number, y: number, v: number, lit: number): number =>
    b.point([x, y, z * s.d], x / tile, v, [lit, lit, lit * 0.98], 1, KIND.paint, 0, -1);
  const paper = 0.72;
  const dadoV = paper + 0.04;
  // Paper, a touch darker toward the ceiling; the panelling below it.
  b.quad(p(-w, top, 0.01, 0.72), p(w, top, 0.01, 0.72), p(w, dado, paper - 0.01, 1.04), p(-w, dado, paper - 0.01, 1.04));
  b.quad(p(-w, dado, dadoV, 0.98), p(w, dado, dadoV, 0.98), p(w, low, 0.99, 0.9), p(-w, low, 0.99, 0.9));
}

/** The shelf wall that stands where the Garden's fence does. */
function shelves(s: Stage): (Standing & { readonly part: ToyProp })[] {
  const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const h = s.tall ? TOY_SHELVES.tall : TOY_SHELVES.wide;
  const base = standAt(s, { x: 0, z, h });
  const [, , bw, bh] = TOY_BOXES.shelf_a;
  const step = base.h * (bw / bh) * 0.96;
  const half = s.width / 2 / seenAt(z) + s.d * EYE.swayX * Math.max(1.3, -z * 1.05);
  const n = Math.ceil(half / step);
  const out: (Standing & { readonly part: ToyProp })[] = [];
  for (let i = -n; i <= n; i++) {
    const j = i + n;
    out.push({
      part: (TOY_SHELVES.parts[j % TOY_SHELVES.parts.length] ?? 'shelf_a') as ToyProp,
      prop: (TOY_SHELVES.parts[j % TOY_SHELVES.parts.length] ?? 'shelf_a') as ToyProp,
      x: i * step,
      y: base.y,
      z: base.z,
      h: base.h * (TOY_SHELVES.heights[j % TOY_SHELVES.heights.length] ?? 1),
      flip: j % 3 === 1,
      lit: TOY_SHELVES.lights[j % TOY_SHELVES.lights.length] ?? 1,
      sway: 0,
    });
  }
  return out;
}

/** One prop, standing (or lying) in the shop. */
function drawProp(b: Builder, s: Stage, p: Standing): void {
  const [bx, by, bw, bh] = TOY_BOXES[p.prop];
  const w = (p.h * bw) / bh;
  const u0 = (bx + INSET) / TOY_SIZE.w;
  const u1 = (bx + bw - INSET) / TOY_SIZE.w;
  const v0 = (by + INSET) / TOY_SIZE.h;
  const v1 = (by + bh - INSET) / TOY_SIZE.h;
  const l = p.flip ? u1 : u0;
  const r = p.flip ? u0 : u1;
  const haze = hazeAt(s, p.z / s.d);
  const rgb = [p.lit, p.lit, p.lit];
  const phase = (p.x * 0.013 + p.z * 0.007) % 6.283;
  if (TOY_FLAT.has(p.prop)) {
    const deep = (w * bh) / bw / 2;
    const q = (x: number, z: number, u: number, v: number): number =>
      b.point([p.x + x, s.floorY + 1, p.z + z], u, v, rgb, 1, KIND.prop, haze);
    b.quad(q(-w / 2, -deep, l, v0), q(w / 2, -deep, r, v0), q(w / 2, deep, r, v1), q(-w / 2, deep, l, v1));
    return;
  }
  const hang = HANGERS.has(p.prop);
  const q = (x: number, y: number, u: number, v: number, sway: number): number =>
    b.point([p.x + x, p.y + y, p.z], u, v, rgb, 1, KIND.prop, haze, sway, phase);
  b.quad(
    q(-w / 2, p.h, l, v0, hang ? 0 : p.sway),
    q(w / 2, p.h, r, v0, hang ? 0 : p.sway),
    q(w / 2, 0, r, v1, hang ? p.sway : 0),
    q(-w / 2, 0, l, v1, hang ? p.sway : 0),
  );
}

/** The soft dark under a standing prop. */
function shadow(b: Builder, s: Stage, p: Standing): void {
  if (TOY_FLAT.has(p.prop) || p.y > s.floorY + p.h * 0.5 || HANGERS.has(p.prop)) return;
  const [, , bw, bh] = TOY_BOXES[p.prop];
  const w = (p.h * bw) / bh;
  blob(b, [p.x + p.h * 0.04, s.floorY, p.z + p.h * 0.06], w * 0.46, Math.min(w * 0.12, p.h * 0.2), AIR.blob);
}

/** The whole still stage. `full` false leaves out the extra props. */
export function toyGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const props = (s.tall ? TOY_TALL : TOY_WIDE).filter((p) => full || !p.extra).map((p) => standing(s, p));
  const wallOfShelves = shelves(s);
  const fenceZ = wallOfShelves[0]?.z ?? 0;
  const all: Standing[] = [...props, ...wallOfShelves].sort((p, q) => p.z - q.z);
  wall(b, s);
  lawn(b, s);
  for (const p of all.filter((q) => q.z < fenceZ)) drawProp(b, s, p);
  const front = all.filter((q) => q.z >= fenceZ);
  // Every shadow lies on the floor before anything in front of the shelves stands on it.
  for (const p of front) shadow(b, s, p);
  for (const p of front) drawProp(b, s, p);
  void WHITE;
  void TOY_WALL;
  return b.done();
}

/** Bakes the shop's three pictures and hands the stage its own rules. */
export function toyArt(): Promise<StageArt> {
  const k = LOW_POWER ? 0.7 : 1;
  const props = bakeToyAtlas(k);
  return Promise.resolve({
    place: 'toyshop',
    flats: new Map(),
    atlas: bakeWall(k),
    grass: bakeFloor(k),
    props,
    look: null,
    spec: { geometry: toyGeometry, air: TOY_AIR, covers: false, life: false },
  });
}
