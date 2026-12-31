/** The Office's stage: the wall with its windows, the carpet, the row of cubicle screens and the painted props stood up as one geometry (farthest first), through the Garden's own builder and material. */

import type { BufferGeometry } from 'three';

import { EYE, FLOOR } from '../../diorama/diorama.data';
import { pastView, seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import type { PlaceStage } from '../placeStages';
import { drawSet, standing, type PropSetData, type SetStanding } from '../propSet';
import {
  OFFICE_AIR,
  OFFICE_BOXES,
  OFFICE_FLAT,
  OFFICE_SCREENS,
  OFFICE_SIZE,
  OFFICE_TALL,
  OFFICE_WALL,
  OFFICE_WIDE,
} from './office.data';

const OFFICE_PROPS: PropSetData = {
  boxes: OFFICE_BOXES,
  size: OFFICE_SIZE,
  flat: OFFICE_FLAT,
  hangers: new Set<string>(),
};

/** How far back the wall stands, and how far its foot rail is above the floor (a share of the view's height). */
const WALL_Z = -2.2;
const RAIL = 0.06;

/** The wall: pale panels over a peach skirting, from beyond the top to below the floor. */
function wall(b: Builder, s: Stage): void {
  const k = seenAt(WALL_Z);
  const w = s.width / 2 / k + s.d * pastView(WALL_Z, 0.3);
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.4;
  const rail = s.floorY + (s.height * RAIL) / k;
  const tile = s.height * 1.2;
  const p = (x: number, y: number, v: number, lit: number): number =>
    b.point([x, y, WALL_Z * s.d], x / tile, v, [lit, lit, lit], 1, KIND.paint, 0, -1);
  const above = OFFICE_WALL.rail;
  b.quad(p(-w, top, 0.01, 0.82), p(w, top, 0.01, 0.78), p(w, rail, above - 0.01, 1), p(-w, rail, above - 0.01, 1.04));
  b.quad(p(-w, rail, above, 1), p(w, rail, above, 0.97), p(w, low, 0.99, 0.88), p(-w, low, 0.99, 0.9));
}

/** The cubicle screens that stand where the Garden's fence does. */
function screens(s: Stage): SetStanding[] {
  const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const base = standAt(s, { x: 0, z, h: s.tall ? OFFICE_SCREENS.tall : OFFICE_SCREENS.wide });
  const [, , bw, bh] = OFFICE_BOXES.screen_a;
  const step = base.h * (bw / bh) * OFFICE_SCREENS.overlap;
  const half = s.width / 2 / seenAt(z) + s.d * EYE.swayX * Math.max(1.3, -z * 1.05);
  const n = Math.ceil(half / step);
  const pick = <T>(list: readonly T[], j: number): T => list[j % list.length] as T;
  const out: SetStanding[] = [];
  for (let i = -n; i <= n; i++) {
    const j = i + n;
    out.push({
      prop: pick<string>(OFFICE_SCREENS.parts, j),
      x: i * step,
      y: base.y,
      z: base.z,
      h: base.h * pick<number>(OFFICE_SCREENS.heights, j),
      flip: j % 4 === 2,
      lit: pick<number>(OFFICE_SCREENS.lights, j),
      sway: 0,
    });
  }
  return out;
}

/** The whole still stage. `full` false leaves out the extra props. */
export function officeGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const props = (s.tall ? OFFICE_TALL : OFFICE_WIDE)
    .filter((p) => full || !p.extra)
    .map((p) => standing(s, p));
  const row = screens(s);
  wall(b, s);
  lawn(b, s);
  drawSet(OFFICE_PROPS, b, s, [...props, ...row], row[0]?.z ?? 0);
  return b.done();
}

/** Bakes the room's three pictures and hands the stage its own rules. */
async function officeArt(): Promise<StageArt> {
  // Fetched here, not at import: the config, so the stage tables stay free of the game engine, and the painters, so no other place downloads them.
  const [{ LOW_POWER }, { bakeCarpet, bakeOfficeAtlas, bakeOfficeWall }] = await Promise.all([
    import('../../../config'),
    import('./officeBake'),
  ]);
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeOfficeWall(k),
    grass: bakeCarpet(k),
    props: bakeOfficeAtlas(k),
    look: null,
  };
}

/** The Office's row in `worlds/placeStages.ts`. */
export const OFFICE_STAGE: PlaceStage = {
  id: 'office',
  art: officeArt,
  geometry: officeGeometry,
  air: OFFICE_AIR,
};
