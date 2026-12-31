/** The Wild West's stage put together, farthest first: the sundown sky, the desert and its table mountains, the water tower, the houses of the street, and what stands before them (fetched with the place: `saloonStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, drawSetProp, standing, type PropSetData } from '../propSet';
import { bakeSheet, bakeSky, bakeStreet, SKY_PX } from './saloonBake';
import { house } from './saloonTown';
import {
  BOXES,
  FAR_TALL,
  FAR_WIDE,
  HOUSES_TALL,
  HOUSES_WIDE,
  SHEET,
  STREET,
  THINGS_TALL,
  THINGS_WIDE,
} from './saloon.data';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(['bunting']),
};

/** The whole still stage. `full` false leaves out the extras. */
export function saloonGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: STREET.far, wide: STREET.far }, tile: STREET.tile });
  for (const p of s.tall ? FAR_TALL : FAR_WIDE) drawSetProp(SET, b, s, standing(s, p));
  for (const p of s.tall ? HOUSES_TALL : HOUSES_WIDE) house(b, s, p, full);
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => full || !p.extra)
    .map((p) => standing(s, p));
  drawSet(SET, b, s, things, -9 * s.d);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function saloonArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeStreet(k),
    props: bakeSheet(k),
    look: null,
  };
}
