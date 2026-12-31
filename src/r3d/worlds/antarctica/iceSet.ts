/** The still stage of Antarctica, farthest first: the dusk, the sea past the shelf's edge, the ice, what lies flat on it and every shadow. What stands on it, its reflection and the lights are drawn by `iceLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import {
  BERGS,
  BOXES,
  IGLOO,
  SEA,
  SHELF,
  THINGS_TALL,
  THINGS_WIDE,
  type Placed,
} from './antarctica.data';
import { uvOf } from './Cards';
import { bakeIce, bakeSky, sheetOf, SKY_PX } from './iceBake';
import { hutAt } from './iceCamp';
import { pick, reach, tallAt, xAt } from './iceKit';

/** One picture lying flat on the ice. */
function flat(b: Builder, s: Stage, p: Placed): void {
  const [, , bw, bh] = BOXES[p.prop];
  const w = (tallAt(s, p.h, p.z) * bw) / bh / 2;
  const deep = (w * bh) / bw;
  const [x, z] = [xAt(s, p.x, p.z), p.z * s.d];
  const [u0, v0, u1, v1] = uvOf(p.prop);
  const [l, r] = p.flip ? [u1, u0] : [u0, u1];
  const q = (i: number, j: number, u: number, v: number): number =>
    b.point([x + i * w, s.floorY + 1, z + j * deep], u, v, [1, 1, 1], 1, KIND.prop, 0);
  b.quad(q(-1, -1, l, v0), q(1, -1, r, v0), q(1, 1, r, v1), q(-1, 1, l, v1));
}

/** The sea from the horizon to the ice: bands of colour, rose under the dusk to deep blue. */
function sea(b: Builder, s: Stage): void {
  const n = SEA.rows;
  const cols = 4;
  const ids = SEA.colours.map((rgb, i) => {
    const z = SEA.far + (SHELF.edge + 0.02 - SEA.far) * (1 - (1 - i / n) ** 1.6);
    const half = reach(s, z);
    return [...Array(cols + 1).keys()].map((c) =>
      b.point([half * ((c / cols) * 2 - 1), s.floorY - 1, z * s.d], 0, 0, rgb, 1, KIND.plain, 0),
    );
  });
  for (let r = 0; r < n; r++)
    for (let c = 0; c < cols; c++)
      b.quad(
        ids[r]?.[c] ?? 0,
        ids[r]?.[c + 1] ?? 0,
        ids[r + 1]?.[c + 1] ?? 0,
        ids[r + 1]?.[c] ?? 0,
      );
}

/** The still stage. `full` false leaves out the extras. */
export function iceGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  sea(b, s);
  lawn(b, s, { far: { tall: SHELF.edge, wide: SHELF.edge }, tile: SHELF.tile });
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => full || !p.extra);
  // The sun is low on the left: shadows fall long and soft to the right.
  const shade = (x: number, z: number, half: number, deep: number, a: number): void =>
    blob(b, [x + half * 0.4, s.floorY + 1, z * s.d], half * 1.3, deep, a);
  for (const p of things) if (p.flat) flat(b, s, p);
  for (const p of things.filter((q) => !q.flat)) {
    const h = tallAt(s, p.h, p.z);
    shade(
      xAt(s, p.x, p.z),
      p.z + 0.006,
      ((h * BOXES[p.prop][2]) / BOXES[p.prop][3]) * 0.46,
      h * 0.2,
      AIR.blob * 1.1,
    );
  }
  for (const r of pick(s, BERGS)) {
    if (r.afloat) continue;
    const rad = tallAt(s, r.h, r.z) * r.r;
    shade(xAt(s, r.x, r.z), r.z + 0.1, rad * 1.1, rad * 0.8, AIR.blob * 1.1);
  }
  const hut = hutAt(s);
  shade(hut.x, (hut.z - hut.deep * 0.4) / s.d, hut.w * 1.25, hut.deep * 0.78, AIR.blob * 1.6);
  const g = pick(s, IGLOO);
  const r = tallAt(s, g.h, g.z) * IGLOO.r;
  shade(xAt(s, g.x, g.z), g.z, r * 1.1, r * 1.05, AIR.blob * 1.3);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function iceArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeIce(k), props: sheetOf(k), look: null };
}
