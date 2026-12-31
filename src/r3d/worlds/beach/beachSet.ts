/** The Beach's still stage, farthest first: the summer sky, the sand, the sea and its wet edge, what lies on the sand and every shadow. What stands on it is drawn over the waves, by `beachLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { bakeSand, bakeSky, SKY_PX, sheetOf } from './beachBake';
import { BOXES, HUTS, PALMS, SAND, SEA, SHORE, THINGS_TALL, THINGS_WIDE, WINDBREAK, type Placed } from './beach.data';
import { pick, reach, tallAt, xAt } from './beachKit';
import { uvOf } from './Cards';
import { shoreZ } from './shoreRules';

/** A colour of the sea, `k` 0 at the horizon and 1 at the shore. */
function seaColour(k: number): readonly number[] {
  const at = Math.max(0, Math.min(1, k)) * (SEA.colours.length - 1);
  const i = Math.min(SEA.colours.length - 2, Math.floor(at));
  const a = SEA.colours[i] ?? [];
  const b = SEA.colours[i + 1] ?? [];
  return [0, 1, 2].map((c) => (a[c] ?? 0) + ((b[c] ?? 0) - (a[c] ?? 0)) * (at - i));
}

/** Rows of points across the shore, each row `z(u)` deep, joined into a sheet. */
function sheet(b: Builder, s: Stage, rows: readonly { z: (u: number) => number; rgb: readonly number[]; a: number; haze: number }[]): void {
  const ids = rows.map((r) =>
    [...Array(SEA.cols + 1).keys()].map((c) => {
      const u = (c / SEA.cols) * 2 - 1;
      const z = r.z(u);
      return b.point([u * reach(s, z), s.floorY + 0.6, z * s.d], 0, 0, r.rgb, r.a, KIND.plain, r.haze);
    }),
  );
  for (let r = 0; r + 1 < ids.length; r++)
    for (let c = 0; c < SEA.cols; c++)
      b.quad(ids[r]?.[c] ?? 0, ids[r]?.[c + 1] ?? 0, ids[r + 1]?.[c + 1] ?? 0, ids[r + 1]?.[c] ?? 0);
}

function sea(b: Builder, s: Stage): void {
  // Wet sand first: dark where the foam has been, dry at its near edge.
  const wet = (d: number, a: number): Parameters<typeof sheet>[2][number] => ({
    z: (u) => shoreZ(u) + d,
    rgb: SEA.wet,
    a,
    haze: 0.04,
  });
  sheet(b, s, [wet(-0.12, 0.62), wet(SHORE.wet * 0.7, 0.5), wet(SHORE.wet * 1.45, 0)]);
  const rows = [...Array(SEA.rows + 1).keys()].map((i) => {
    const k = i / SEA.rows;
    // Rows close up toward the horizon, where the eye sees them closer too.
    const share = 1 - (1 - k) ** 1.7;
    return {
      z: (u: number): number => SEA.far + (shoreZ(u) - SEA.far) * share,
      rgb: seaColour(k),
      a: i === SEA.rows ? 0 : 1,
      haze: SEA.haze * (1 - k) ** 2,
    };
  });
  sheet(b, s, rows);
}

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

/** The still sand and sea. `full` false leaves out the extras. */
export function beachGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: SAND.far, wide: SAND.far }, tile: SAND.tile });
  sea(b, s);
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => full || !p.extra);
  for (const p of things.filter((q) => q.flat)) flat(b, s, p);
  // The sun is high on the left: every shadow lies short and to the right.
  const shade = (x: number, z: number, half: number, deep: number, a: number): void =>
    blob(b, [x + half * 0.35, s.floorY + 1, z * s.d], half * 1.25, deep, a);
  for (const p of things.filter((q) => !q.flat)) {
    const h = tallAt(s, p.h, p.z);
    const w = (h * BOXES[p.prop][2]) / BOXES[p.prop][3];
    shade(xAt(s, p.x, p.z), p.z + 0.01, w * 0.46, h * 0.2, AIR.blob);
  }
  for (const h of pick(s, HUTS)) {
    const t = tallAt(s, h.h, h.z);
    shade(xAt(s, h.x, h.z), h.z - (t * HUTS.deep * 0.4) / s.d, t * 0.52, t * 0.66, AIR.blob * 1.2);
  }
  for (const p of pick(s, PALMS)) {
    const t = tallAt(s, p.h, p.z);
    shade(xAt(s, p.x, p.z), p.z, t * 0.09, t * 0.04, AIR.blob * 1.3);
    // The crown's shade lies away from the sun, on the sand.
    blob(b, [xAt(s, p.x, p.z) + t * 0.52, s.floorY + 1, (p.z + 0.1) * s.d], t * 0.44, t * 0.16, AIR.blob * 0.8);
  }
  const wind = pick(s, WINDBREAK);
  wind.stakes.slice(1).forEach(([x = 0, z = 0], i) => {
    const [x0 = 0, z0 = 0] = wind.stakes[i] ?? [];
    const a = xAt(s, x0, z0);
    const c = xAt(s, x, z);
    shade((a + c) / 2, (z + z0) / 2 + 0.02, Math.abs(c - a) / 2, tallAt(s, wind.h, z) * 0.36, AIR.blob);
  });
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function beachArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeSand(k), props: sheetOf(k), look: null };
}
