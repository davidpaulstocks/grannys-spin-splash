/** The Beach's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { BEACH_AIR } from './beachAir.data';
import { beachLife } from './beachLife';
import { beachArt, beachGeometry } from './beachSet';

export const BEACH_STAGE: PlaceStage = {
  id: 'beach',
  art: beachArt,
  geometry: beachGeometry,
  air: BEACH_AIR,
  life: beachLife,
};
