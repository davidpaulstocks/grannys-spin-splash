/** The row of Under the Sea in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { SEA_AIR } from './seaAir.data';
import { seaLife } from './seaLife';
import { seaArt, seaGeometry } from './seaSet';

export const SEA_STAGE: PlaceStage = {
  id: 'sea',
  art: seaArt,
  geometry: seaGeometry,
  air: SEA_AIR,
  life: seaLife,
};
