/** The Desert's stage put together, farthest first: the sundown sky and its sun, the pyramids and the dunes, the rock arch, the ruin, the oasis with its palms, the tent, and what stands about the camp (fetched with the place: `desertStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, drawSetProp, standing, type PropSetData } from '../propSet';
import { bakeSand, bakeSheet, bakeSky, SKY_PX } from './desertBake';
import { arch, ruin, tent } from './desertCamp';
import { dune, pyramid, track } from './desertLand';
import {
  BOXES,
  DUNES_TALL,
  DUNES_WIDE,
  PYRAMIDS_TALL,
  PYRAMIDS_WIDE,
  SAND,
  SHEET,
  SUN_AT,
  THINGS_TALL,
  THINGS_WIDE,
} from './desert.data';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  // The pool lies on the sand: no shadow under it, and none under a string of lanterns.
  hangers: new Set<string>(['lanterns', 'pool']),
};
/** Pyramids stand before the dunes farther than this and behind the nearer ones. */
const FAR_DUNE = -3.4;

/** The whole still stage. `full` false leaves out the extras. */
export function desertGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  drawSetProp(SET, b, s, standing(s, s.tall ? SUN_AT.tall : SUN_AT.wide));
  lawn(b, s, { far: { tall: SAND.far, wide: SAND.far }, tile: SAND.tile });
  const dunes = s.tall ? DUNES_TALL : DUNES_WIDE;
  for (const d of dunes) if (d.z <= FAR_DUNE) dune(b, s, d);
  for (const p of s.tall ? PYRAMIDS_TALL : PYRAMIDS_WIDE) pyramid(b, s, p);
  for (const d of dunes) if (d.z > FAR_DUNE) dune(b, s, d);
  track(b, s);
  arch(b, s);
  ruin(b, s);
  tent(b, s);
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => full || !p.extra)
    .map((p) => standing(s, p));
  drawSet(SET, b, s, things, -9 * s.d);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function desertArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeSand(k),
    props: bakeSheet(k),
    look: null,
  };
}
