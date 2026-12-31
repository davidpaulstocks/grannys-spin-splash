/** The Desert's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { DESERT_AIR } from './desertAir.data';
import { desertLife } from './desertLife';
import { desertArt, desertGeometry } from './desertSet';

export const DESERT_STAGE: PlaceStage = {
  id: 'desert',
  art: desertArt,
  geometry: desertGeometry,
  air: DESERT_AIR,
  life: desertLife,
};
