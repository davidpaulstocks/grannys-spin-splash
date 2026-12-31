/** The Mountains' row in `worlds/placeStages.ts`: how to paint them, stand them, light them and fill them with life. */

import type { PlaceStage } from '../placeStages';
import { MOUNTAINS_AIR } from './mountainsAir.data';
import { mountainsLife } from './mtLife';
import { mountainsArt, mountainsGeometry } from './mtSet';

export const MOUNTAINS_STAGE: PlaceStage = {
  id: 'mountains',
  art: mountainsArt,
  geometry: mountainsGeometry,
  air: MOUNTAINS_AIR,
  life: mountainsLife,
};
