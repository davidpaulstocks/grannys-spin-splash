/** The Toy Shop's row in `worlds/placeStages.ts`: its pictures are baked at load, its set stands from the Garden's own builder. */

import type { PlaceStage } from '../placeStages';
import { TOY_AIR } from './toyshop.data';
import { toyArt, toyGeometry } from './toyStage';

export const TOY_STAGE: PlaceStage = {
  id: 'toyshop',
  art: toyArt,
  geometry: toyGeometry,
  air: TOY_AIR,
};
