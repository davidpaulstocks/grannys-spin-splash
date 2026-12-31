/** Dinosaur Valley's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { DINO_AIR } from './dinoAir.data';
import { dinoLife } from './dinoLife';
import { dinoArt, dinoGeometry } from './dinoSet';

export const DINO_STAGE: PlaceStage = {
  id: 'dino',
  art: dinoArt,
  geometry: dinoGeometry,
  air: DINO_AIR,
  life: dinoLife,
};
