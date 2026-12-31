/** The Toy Shop's stage: the wall, the floor, the shelf wall and the painted props stood up as one geometry (farthest first), through the Garden's own builder and material. */

import type { BufferGeometry } from 'three';

import { EYE, FLOOR } from '../../diorama/diorama.data';
import { pastView, seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { drawSet, standing, type PropSetData, type SetStanding } from '../propSet';
import { bakeFloor, bakeToyAtlas, bakeWall } from './toyBake';
import {
  TOY_BOXES,
  TOY_FLAT,
  TOY_SHELVES,
  TOY_SIZE,
  TOY_TALL,
  TOY_WIDE,
} from './toyshop.data';

/** The shop's props as the shared set builder reads them. */
const TOY_SET: PropSetData = {
  boxes: TOY_BOXES,
  size: TOY_SIZE,
  flat: TOY_FLAT as ReadonlySet<string>,
  hangers: new Set<string>(['bunting', 'lights']),
};

/** The wall: paper over a wooden dado, from beyond the top to below the floor. */
function wall(b: Builder, s: Stage): void {
  const z = -2.2;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * pastView(z, 0.3);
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
function shelves(s: Stage): SetStanding[] {
  const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const h = s.tall ? TOY_SHELVES.tall : TOY_SHELVES.wide;
  const base = standAt(s, { x: 0, z, h });
  const [, , bw, bh] = TOY_BOXES.shelf_a;
  const step = base.h * (bw / bh) * 0.96;
  const half = s.width / 2 / seenAt(z) + s.d * EYE.swayX * Math.max(1.3, -z * 1.05);
  const n = Math.ceil(half / step);
  const out: SetStanding[] = [];
  for (let i = -n; i <= n; i++) {
    const j = i + n;
    out.push({
      prop: (TOY_SHELVES.parts[j % TOY_SHELVES.parts.length] ?? 'shelf_a') as string,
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

/** The whole still stage. `full` false leaves out the extra props. */
export function toyGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const props = (s.tall ? TOY_TALL : TOY_WIDE).filter((p) => full || !p.extra).map((p) => standing(s, p));
  const wallOfShelves = shelves(s);
  const fenceZ = wallOfShelves[0]?.z ?? 0;
  wall(b, s);
  lawn(b, s);
  drawSet(TOY_SET, b, s, [...props, ...wallOfShelves], fenceZ);
  return b.done();
}

/** Bakes the shop's three pictures and hands the stage its own rules. */
export async function toyArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  const props = bakeToyAtlas(k);
  return {
    flats: new Map(),
    atlas: bakeWall(k),
    grass: bakeFloor(k),
    props,
    look: null,
  };
}
