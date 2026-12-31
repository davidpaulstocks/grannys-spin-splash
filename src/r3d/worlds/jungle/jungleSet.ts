/** The Jungle's stage put together, farthest first: the light over the canopy, the mossy floor, the woods in the mist, the temple and its causeway, the waterfall, and what grows round the clearing (fetched with the place: `jungleStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, standing, type PropSetData, type SetProp } from '../propSet';
import { BACK, BOXES, MOSS, SHEET, THINGS } from './jungle.data';
import { bakeMoss, bakeSheet, bakeSky, SKY_PX } from './jungleBake';
import { canopy, causeway, cliff, temple, woods } from './jungleGeometry';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(['vine_a', 'vine_b']),
};

/** The whole still stage. `full` false leaves out the extras. */
export function jungleGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const stand = (all: readonly SetProp[]): void =>
    drawSet(SET, b, s, all.filter((p) => full || !p.extra).map((p) => standing(s, p)), -9 * s.d);
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: MOSS.far, wide: MOSS.far }, tile: MOSS.tile });
  woods(b, s);
  stand(s.tall ? BACK.tall : BACK.wide);
  causeway(b, s);
  temple(b, s);
  cliff(b, s);
  canopy(b, s);
  stand(s.tall ? THINGS.tall : THINGS.wide);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function jungleArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeMoss(k),
    props: bakeSheet(k),
    look: null,
  };
}
