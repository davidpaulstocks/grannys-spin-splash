/** Dinosaur Valley's stage put together, farthest first: the evening sky, the cliffs, the volcano, the canopy, the ground with its river of lava and its footprints, the tree ferns, the ribs and what stands among them (fetched with the place: `dinoStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, hazeAt } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSetProp, setShadow, standing, type PropSetData } from '../propSet';
import { bakeEarth, bakeSheet, bakeSky, SKY_PX } from './dinoBake';
import { BOXES, EARTH, LINES, RIBS, SHEET, THINGS_TALL, THINGS_WIDE, TREES_TALL, TREES_WIDE } from './dino.data';
import { prints, river } from './dinoGround';
import { ribs, treeFern } from './dinoGrowth';
import { across, pick } from './dinoKit';
import { volcano } from './dinoVolcano';

const SET: PropSetData = { boxes: BOXES, size: SHEET, flat: new Set<string>(), hangers: new Set<string>() };

/** The whole still stage. `full` false leaves out the extras. */
export function dinoGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const { ridge, canopy } = LINES;
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: EARTH.far, wide: EARTH.far }, tile: EARTH.tile });
  across(b, s, 'ridge', ridge.z, pick(s, ridge.h), hazeAt(s, ridge.z) * 0.6);
  volcano(b, s);
  across(b, s, 'canopy', canopy.z, pick(s, canopy.h), hazeAt(s, canopy.z) * 0.5);
  river(b, s);
  prints(b, s);
  // Everything that stands, from the back of the valley to the front.
  const all: { z: number; draw: () => void }[] = [];
  for (const t of pick(s, { tall: TREES_TALL, wide: TREES_WIDE })) if (full || !t.extra) all.push({ z: t.z, draw: () => treeFern(b, s, t) });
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
  all.push({ z: pick(s, RIBS.at).z, draw: () => ribs(b, s) });
  for (const one of all.sort((p, q) => p.z - q.z)) one.draw();
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function dinoArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeEarth(k), props: bakeSheet(k), look: null };
}
