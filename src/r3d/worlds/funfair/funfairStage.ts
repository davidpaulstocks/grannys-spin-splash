/**
 * The Funfair's row in `worlds/placeStages.ts`. Unlike the other rows it is built on the Garden's own pipeline (a Blender stage of flats,
 * the board machinery, covers): its numbers (`funfair.data.ts`) are stood up in the data that pipeline reads (`stagePlace.ts`, `overlay.ts`),
 * so the Garden's own air objects (`GARDEN_AIR`) are the Funfair's while it plays.
 */

import { loadStageArt } from '../../diorama/stageArt';
import { stageGeometry } from '../../diorama/stageMesh';
import { GARDEN_AIR } from '../airSpec';
import type { PlaceStage } from '../placeStages';
import { setStagePlace } from '../stagePlace';

const enter = (): void => void setStagePlace('funfair');

export const FUNFAIR_STAGE: PlaceStage = {
  id: 'funfair',
  enter,
  art: () => {
    enter();
    return loadStageArt();
  },
  geometry: (s, full, art) => {
    enter();
    return stageGeometry(s, art.flats, full);
  },
  air: GARDEN_AIR,
};
