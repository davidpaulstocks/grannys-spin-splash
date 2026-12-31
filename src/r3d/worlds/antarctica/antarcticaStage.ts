/** Antarctica's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { ANTARCTICA_AIR } from './antarcticaAir.data';
import { iceLife } from './iceLife';
import { iceArt, iceGeometry } from './iceSet';

export const ANTARCTICA_STAGE: PlaceStage = {
  id: 'antarctica',
  art: iceArt,
  geometry: iceGeometry,
  air: ANTARCTICA_AIR,
  life: iceLife,
};
