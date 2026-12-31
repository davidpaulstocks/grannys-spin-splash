/** The Wild West's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { SALOON_AIR } from './saloonAir.data';
import { saloonLife } from './saloonLife';
import { saloonArt, saloonGeometry } from './saloonSet';

export const SALOON_STAGE: PlaceStage = {
  id: 'saloon',
  art: saloonArt,
  geometry: saloonGeometry,
  air: SALOON_AIR,
  life: saloonLife,
};
