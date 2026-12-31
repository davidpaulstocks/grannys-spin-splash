/** The Cricket Pitch's stage put together, farthest first: the sky, the mown green, the far woods and the big trees, the fence, the sightscreen, the pavilion, the strip and the rope, and what lies about (fetched with the place: `cricketStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, standing, type PropSetData, type SetProp } from '../propSet';
import { bakeGrass, bakeSheet, bakeSky, SKY_PX } from './cricketBake';
import { fence, pavilion, sightscreen, woods } from './cricketGreen';
import { fenceZ } from './cricketKit';
import { cricketLife } from './cricketLife';
import { rope, strip, stumps } from './cricketPitch';
import {
  BOXES,
  BUSHES_TALL,
  BUSHES_WIDE,
  GREEN,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
  TREES_TALL,
  TREES_WIDE,
} from './cricket.data';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(['bunting']),
};

/** The whole still stage. `full` false leaves out the extras. */
export function cricketGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const stand = (all: readonly SetProp[], from = 0): void =>
    drawSet(
      SET,
      b,
      s,
      all.filter((p) => full || !p.extra).map((p) => standing(s, { ...p, z: p.z + from })),
      -9 * s.d,
    );
  const far = fenceZ(s) - 1.4;
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: far, wide: far }, tile: GREEN.tile });
  woods(b, s);
  stand(s.tall ? TREES_TALL : TREES_WIDE, fenceZ(s));
  fence(b, s);
  strip(b, s);
  sightscreen(b, s);
  pavilion(b, s);
  stand(s.tall ? BUSHES_TALL : BUSHES_WIDE, fenceZ(s));
  rope(b, s);
  stumps(b, s);
  stand(s.tall ? THINGS_TALL : THINGS_WIDE);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function cricketArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeGrass(k),
    props: bakeSheet(k),
    look: null,
  };
}

export { cricketLife };
