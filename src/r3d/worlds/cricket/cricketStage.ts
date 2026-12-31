/** The Cricket Pitch's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { CRICKET_AIR } from './cricketAir.data';
import { cricketArt, cricketGeometry, cricketLife } from './cricketSet';

export const CRICKET_STAGE: PlaceStage = {
  id: 'cricket',
  art: cricketArt,
  geometry: cricketGeometry,
  air: CRICKET_AIR,
  life: cricketLife,
};
