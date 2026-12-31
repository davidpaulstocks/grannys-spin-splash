/** The Speedboat's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { boatLife } from './boatLife';
import { boatArt, boatGeometry } from './boatSet';
import { SPEEDBOAT_AIR } from './speedboatAir.data';

export const SPEEDBOAT_STAGE: PlaceStage = {
  id: 'speedboat',
  art: boatArt,
  geometry: boatGeometry,
  air: SPEEDBOAT_AIR,
  life: boatLife,
};
