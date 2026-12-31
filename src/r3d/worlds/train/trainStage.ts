/** The Train's stage (docs/WORLD_TRAIN_2026-12-30.md): an old-fashioned carriage with a long run of windows, the country going by behind the glass, through the Garden's own builder and material. */

import type { StageArt } from '../../diorama/stageArt';
import type { PlaceStage } from '../placeStages';
import { TRAIN_AIR } from './train.data';
import { trainGeometry } from './trainGeometry';
import { trainLife } from './trainLife';

/** Paints the carriage's pictures and hands the stage its own rules. */
async function trainArt(): Promise<StageArt> {
  const [{ LOW_POWER }, { bakeBay, bakeTrainAtlas, bakeTrainCarpet }] = await Promise.all([
    import('../../../config'),
    import('./trainBake'),
  ]);
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeBay(k),
    grass: bakeTrainCarpet(k),
    props: bakeTrainAtlas(k),
    look: null,
  };
}

/** The Train's row in `worlds/placeStages.ts`. */
export const TRAIN_STAGE: PlaceStage = {
  id: 'train',
  art: trainArt,
  geometry: trainGeometry,
  air: TRAIN_AIR,
  life: trainLife,
};
