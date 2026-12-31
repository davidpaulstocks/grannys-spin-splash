/** The Jungle's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { JUNGLE_AIR } from './jungleAir.data';
import { jungleLife } from './jungleLife';
import { jungleArt, jungleGeometry } from './jungleSet';

export const JUNGLE_STAGE: PlaceStage = {
  id: 'jungle',
  art: jungleArt,
  geometry: jungleGeometry,
  air: JUNGLE_AIR,
  life: jungleLife,
};
