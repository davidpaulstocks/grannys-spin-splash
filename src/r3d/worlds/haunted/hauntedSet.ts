/** The Haunted House's stage put together, farthest first: far wall, sides and ceiling, the chequered floor, the staircase, what stands about and the cobwebs (fetched with the place: `hauntedStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSetProp, setShadow, standing, type PropSetData } from '../propSet';
import { BOXES, FLOOR, HALL, SHEET, THINGS_TALL, THINGS_WIDE } from './haunted.data';
import { bakeDark, bakeFloor, bakeSheet, SKY_PX } from './hauntedBake';
import { hall, webs } from './hauntedHall';
import { pick } from './hauntedKit';
import { stairs } from './hauntedStairs';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(),
};

/** The whole still stage. `full` false leaves out the extras. */
export function hauntedGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: HALL.back, wide: HALL.back }, tile: FLOOR.tile });
  hall(b, s);
  stairs(b, s);
  const things = pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE });
  for (const p of [...things].sort((a, c) => a.z - c.z))
    if (full || !p.extra) {
      const at = standing(s, p);
      setShadow(SET, b, s, at);
      drawSetProp(SET, b, s, at);
    }
  webs(b, s);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function hauntedArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeDark(),
    grass: bakeFloor(k),
    props: bakeSheet(k),
    look: null,
  };
}
