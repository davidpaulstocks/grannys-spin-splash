/** The still stage Under the Sea, farthest first: the blue water going up to the light, the sand, what lies flat on it and every shadow. What stands on it, and the light that moves over it, is drawn by `seaLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import { seenAt, type Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { uvOf } from './Cards';
import { BOXES, KELP, ROCKS, SAND, THINGS_TALL, THINGS_WIDE, WRECK, type Placed } from './sea.data';
import { bakeSand, bakeWater, sheetOf, WATER_PX } from './seaBake';
import { pick, tallAt, xAt } from './seaKit';

/** One picture lying flat on the sand. */
function flat(b: Builder, s: Stage, p: Placed): void {
  const [, , bw, bh] = BOXES[p.prop];
  const w = (tallAt(s, p.h, p.z) * bw) / bh / 2;
  const deep = (w * bh) / bw;
  const x = xAt(s, p.x, p.z);
  const z = p.z * s.d;
  const [u0, v0, u1, v1] = uvOf(p.prop);
  const [l, r] = p.flip ? [u1, u0] : [u0, u1];
  const q = (i: number, j: number, u: number, v: number): number =>
    b.point([x + i * w, s.floorY + 1, z + j * deep], u, v, [1, 1, 1], 1, KIND.prop, 0);
  b.quad(q(-1, -1, l, v0), q(1, -1, r, v0), q(1, 1, r, v1), q(-1, 1, l, v1));
}

/** The water and the floor. `full` false leaves out the extras. */
export function seaGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: WATER_PX, h: WATER_PX }, px: WATER_PX });
  lawn(b, s, { far: { tall: SAND.far, wide: SAND.far }, tile: SAND.tile });
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => full || !p.extra);
  // The light comes straight down: a shadow lies right under what throws it.
  const shade = (x: number, z: number, half: number, deep: number, a: number): void =>
    blob(b, [x + half * 0.12, s.floorY + 1, z * s.d], half * 1.2, deep, a);
  for (const p of things.filter((q) => q.flat)) {
    const h = tallAt(s, p.h, p.z);
    shade(xAt(s, p.x, p.z), p.z + 0.012, ((h * BOXES[p.prop][2]) / BOXES[p.prop][3]) * 0.5, h * 0.9, AIR.blob * 0.6);
    flat(b, s, p);
  }
  for (const p of things.filter((q) => !q.flat)) {
    const h = tallAt(s, p.h, p.z);
    shade(xAt(s, p.x, p.z), p.z + 0.006, ((h * BOXES[p.prop][2]) / BOXES[p.prop][3]) * 0.46, h * 0.22, AIR.blob * 1.2);
  }
  for (const r of pick(s, ROCKS)) {
    const rad = tallAt(s, r.h, r.z) * r.r;
    shade(xAt(s, r.x, r.z), r.z, rad * 1.15, rad * 1.1, AIR.blob * 1.5);
  }
  for (const k of pick(s, KELP)) {
    const h = tallAt(s, k.h, k.z);
    shade(xAt(s, k.x, k.z), k.z, h * 0.09, h * 0.04, AIR.blob * 1.2);
  }
  const w = pick(s, WRECK);
  const half = (w.half * s.width) / seenAt(w.z);
  shade(xAt(s, w.x, w.z), w.z + 0.1, half * 1.05, half * 0.42, AIR.blob * 1.6);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function seaArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeWater(k), grass: bakeSand(k), props: sheetOf(k), look: null };
}
