/** The Haunted House's row in `worlds/placeStages.ts`: how to paint its crooked hallway, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { HAUNTED_AIR } from './hauntedAir.data';
import { hauntedLife } from './hauntedLife';
import { hauntedArt, hauntedGeometry } from './hauntedSet';

export const HAUNTED_STAGE: PlaceStage = {
  id: 'haunted',
  art: hauntedArt,
  geometry: hauntedGeometry,
  air: HAUNTED_AIR,
  life: hauntedLife,
};
