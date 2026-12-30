/** The Kitchen's row in `worlds/placeStages.ts`: how to paint it, stand it, light it and fill it with life. */

import type { PlaceStage } from '../placeStages';
import { KITCHEN_AIR, kitchenOn } from './kitchen.data';
import { loadKitchenArt } from './kitchenArt';
import { kitchenGeometry } from './kitchenGeometry';
import { kitchenLife } from './kitchenLife';

export const KITCHEN_STAGE: PlaceStage = {
  id: 'kitchen',
  art: loadKitchenArt,
  geometry: kitchenGeometry,
  air: KITCHEN_AIR,
  life: kitchenLife,
};

export { kitchenOn };
