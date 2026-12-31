/** The Stadium's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { STADIUM_AIR } from './stadiumAir.data';
import { stadiumArt, stadiumGeometry, stadiumLife } from './stadiumSet';

export const STADIUM_STAGE: PlaceStage = {
  id: 'stadium',
  art: stadiumArt,
  geometry: stadiumGeometry,
  air: STADIUM_AIR,
  life: stadiumLife,
};
