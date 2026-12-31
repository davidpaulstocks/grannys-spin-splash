/** The Speedboat's still stage, farthest first: the evening sky, the teak deck, the sea on either side of her and past her bow, what lies on the deck and every shadow. What moves is drawn over it, by `boatLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { bakeDeck, bakeSky, SKY_PX, sheetOf } from './boatBake';
import { hullAt, pick, reach, tallAt } from './boatKit';
import { uvOf } from './Cards';
import { BOAT, BOXES, DECK, FITTINGS, FLAG, LYING, SEA, type OnBoard } from './speedboat.data';

/** A colour of the sea, `k` 0 at the horizon and 1 at the stern. */
function seaColour(k: number): readonly number[] {
  const at = Math.max(0, Math.min(1, k)) * (SEA.colours.length - 1);
  const i = Math.min(SEA.colours.length - 2, Math.floor(at));
  const a = SEA.colours[i] ?? [];
  const b = SEA.colours[i + 1] ?? [];
  return [0, 1, 2].map((c) => (a[c] ?? 0) + ((b[c] ?? 0) - (a[c] ?? 0)) * (at - i));
}

/** The water on one side of her, from the horizon to the stern. */
function sea(b: Builder, s: Stage, side: -1 | 1): void {
  const rows = [...Array(SEA.rows + 1).keys()].map((i) => {
    const k = i / SEA.rows;
    // Rows close up toward the horizon, where the eye sees them closer too.
    return { k, z: SEA.far + (BOAT.near - SEA.far) * (1 - (1 - k) ** 1.5) };
  });
  const ids = rows.map(({ k, z }) => {
    const from = hullAt(s, z);
    const to = Math.max(from + 1, reach(s, z));
    return [...Array(SEA.cols + 1).keys()].map((c) => {
      const x = from + (to - from) * (c / SEA.cols);
      return b.point([side * x, s.floorY + 0.6, z * s.d], 0, 0, seaColour(k * 1.25), 1, KIND.plain, SEA.haze * (1 - k) ** 2);
    });
  });
  for (let r = 0; r < SEA.rows; r++)
    for (let c = 0; c < SEA.cols; c++)
      b.quad(ids[r]?.[c] ?? 0, ids[r]?.[c + 1] ?? 0, ids[r + 1]?.[c + 1] ?? 0, ids[r + 1]?.[c] ?? 0);
}

/** One picture lying flat on the deck. */
function flat(b: Builder, s: Stage, p: OnBoard): void {
  const [, , bw, bh] = BOXES[p.prop];
  const w = (tallAt(s, pick(s, p.h), p.z) * bw) / bh / 2;
  const deep = (w * bh) / bw;
  const x = p.on * hullAt(s, p.z);
  const [u0, v0, u1, v1] = uvOf(p.prop);
  const [l, r] = p.flip ? [u1, u0] : [u0, u1];
  const q = (i: number, j: number, u: number, v: number): number =>
    b.point([x + i * w, s.floorY + 1, p.z * s.d + j * deep], u, v, [1, 1, 1], 1, KIND.prop, 0);
  b.quad(q(-1, -1, l, v0), q(1, -1, r, v0), q(1, 1, r, v1), q(-1, 1, l, v1));
}

/** The still boat and sea. `full` false leaves out the extras. */
export function boatGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: DECK.far, wide: DECK.far }, tile: DECK.tile });
  sea(b, s, -1);
  sea(b, s, 1);
  for (const p of LYING) if (full || !p.extra) flat(b, s, p);
  // The sun is low and ahead: every shadow falls long, toward the eye and to the right.
  const shade = (on: number, z: number, half: number, deep: number, a: number): void =>
    blob(b, [on * hullAt(s, z) + half * 0.2, s.floorY + 1, z * s.d + deep * 0.75], half * 1.15, deep, a);
  for (const p of FITTINGS) {
    if (p.prop === 'screen' || p.prop === 'wheel' || p.prop === 'lever') continue;
    const h = tallAt(s, pick(s, p.h), p.z);
    shade(p.on, p.z, (h * BOXES[p.prop][2]) / BOXES[p.prop][3] / 2, h * 0.5, AIR.blob * 1.2);
  }
  shade(FLAG.on, FLAG.z, tallAt(s, pick(s, FLAG.h), FLAG.z) * 0.05, tallAt(s, pick(s, FLAG.h), FLAG.z) * 0.3, AIR.blob);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function boatArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeDeck(k), props: sheetOf(k), look: null };
}
