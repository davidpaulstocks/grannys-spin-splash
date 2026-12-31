/** The Space Station's still stage, farthest first: the night sky, the ground, the landing strip, what lies flat and every shadow. What stands on it is drawn by `spaceLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { uvOf } from './Cards';
import { BOXES, GROUND, STRIP, THINGS_TALL, THINGS_WIDE, WORKS, type Placed, type SpaceProp } from './space.data';
import { SKY_PX, bakeGround, bakeSky, sheetOf } from './spaceBake';
import { pick, stripHalf, tallAt, xAt } from './spaceKit';

type Rgb = readonly [number, number, number];

/** A picture laid on the ground between two depths. */
function lay(b: Builder, s: Stage, id: SpaceProp, x: number, half: number, z0: number, z1: number, rgb: Rgb = [1, 1, 1]): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const q = (px: number, z: number, u: number, v: number): number => b.point([px, s.floorY + 1, z], u, v, rgb, 1, KIND.prop, 0);
  b.quad(q(x - half, z0, u0, v0), q(x + half, z0, u1, v0), q(x + half, z1, u1, v1), q(x - half, z1, u0, v1));
}

/** One picture lying flat on the dust. */
function flat(b: Builder, s: Stage, p: Placed): void {
  const [, , bw, bh] = BOXES[p.prop];
  const deep = tallAt(s, p.h, p.z) / 2;
  const half = (deep * bw) / bh;
  lay(b, s, p.prop, xAt(s, p.x, p.z), half, p.z * s.d - deep, p.z * s.d + deep);
}

/** The night and the ground. `full` false leaves out the extras. */
export function spaceGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: GROUND.far, wide: GROUND.far }, tile: GROUND.tile });
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => full || !p.extra);
  for (const p of things.filter((q) => q.flat)) flat(b, s, p);
  const half = stripHalf(s, pick(s, STRIP.half));
  const step = (STRIP.near - STRIP.far) / STRIP.plates;
  for (let i = 0; i < STRIP.plates; i++) {
    const z = STRIP.far + i * step;
    const lit = 0.94 + (i % 2) * 0.06;
    lay(b, s, 'plate', 0, half, z * s.d, (z + step) * s.d, [lit, lit, lit]);
  }
  // The sun stands to the left: a shadow lies out to the right of what throws it, hard and long.
  const shade = (x: number, z: number, wide: number, a: number): void =>
    blob(b, [x + wide * 0.36, s.floorY + 1, z * s.d], wide * 1.25, wide * 0.42, a);
  const standing = (id: SpaceProp, nx: number, z: number, h: number): void =>
    shade(xAt(s, nx, z), z + 0.012, ((tallAt(s, h, z) * BOXES[id][2]) / BOXES[id][3]) * 0.46, AIR.blob * 1.6);
  for (const p of things.filter((q) => !q.flat)) standing(p.prop, p.x, p.z, p.h);
  for (const d of pick(s, WORKS.desks)) standing('console', d.x, d.z, d.h);
  const w = WORKS.dish;
  standing('legs', pick(s, w.x), pick(s, w.z), pick(s, w.h) * 0.6);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function spaceArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeGround(k), props: sheetOf(k), look: null };
}
