/** The Pirate Ship's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { SHIP_AIR } from './shipAir.data';
import { shipLife } from './shipLife';
import { shipArt, shipGeometry } from './shipSet';

export const SHIP_STAGE: PlaceStage = {
  id: 'ship',
  art: shipArt,
  geometry: shipGeometry,
  air: SHIP_AIR,
  life: shipLife,
};
