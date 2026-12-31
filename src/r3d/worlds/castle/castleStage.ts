/** The Castle's row in `worlds/placeStages.ts`: how to paint its great hall, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { CASTLE_AIR } from './castleAir.data';
import { castleLife } from './castleLife';
import { castleArt, castleGeometry } from './castleSet';

export const CASTLE_STAGE: PlaceStage = {
  id: 'castle',
  art: castleArt,
  geometry: castleGeometry,
  air: CASTLE_AIR,
  life: castleLife,
};
