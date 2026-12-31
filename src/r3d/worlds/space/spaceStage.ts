/** The Space Station's row in `worlds/placeStages.ts`: how to paint its moon base, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { SPACE_AIR } from './spaceAir.data';
import { spaceLife } from './spaceLife';
import { spaceArt, spaceGeometry } from './spaceSet';

export const SPACE_STAGE: PlaceStage = {
  id: 'space',
  art: spaceArt,
  geometry: spaceGeometry,
  air: SPACE_AIR,
  life: spaceLife,
};
