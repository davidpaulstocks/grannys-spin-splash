/** The Castle's stage put together, farthest first: the hall's far wall, sides and roof, the flags and the carpet, the arches and columns with what stands between them (fetched with the place: `castleStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSetProp, setShadow, standing, type PropSetData } from '../propSet';
import { bakeDark, bakeFlags, bakeSheet, SKY_PX } from './castleBake';
import { BOXES, FLAGS, HALL, SHEET, THINGS_TALL, THINGS_WIDE } from './castle.data';
import { carpet, dais, hung, pools } from './castleFloor';
import { hall, rib } from './castleHall';
import { hallOf, pick } from './castleKit';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(),
};

/** The whole still stage. `full` false leaves out the extras. */
export function castleGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const h = hallOf(s);
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: HALL.back, wide: HALL.back }, tile: FLAGS.tile });
  hall(b, s);
  carpet(b, s);
  pools(b, s);
  dais(b, s);
  hung(b, s);
  // The arches and what stands between them, from the far wall to the eye.
  const all: { z: number; draw: () => void }[] = [];
  for (let i = 1; i <= h.pairs; i++)
    all.push({ z: HALL.back + (i * h.bay) / s.d, draw: () => rib(b, s, i) });
  for (const p of pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE }))
    if (full || !p.extra) {
      const at = standing(s, p);
      all.push({
        z: p.z,
        draw: () => {
          setShadow(SET, b, s, at);
          drawSetProp(SET, b, s, at);
        },
      });
    }
  for (const one of all.sort((p, q) => p.z - q.z)) one.draw();
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function castleArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeDark(),
    grass: bakeFlags(k),
    props: bakeSheet(k),
    look: null,
  };
}
