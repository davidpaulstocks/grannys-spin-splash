/**
 * The Funfair's row in `worlds/placeStages.ts`. Unlike the other rows it is built on the Garden's own pipeline (a Blender stage of flats,
 * the board machinery, covers): its numbers (`funfair.data.ts`) are stood up in the data that pipeline reads (`stagePlace.ts`, `overlay.ts`),
 * so the Garden's own air objects (`GARDEN_AIR`) are the Funfair's while it plays.
 */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { GARDEN_AIR } from '../airSpec';
import { setStander, type PlaceStage } from '../placeStages';

/** The Garden's data objects stay out of the start-up code: fetched with the Funfair's art. */
let stand: ((id: string) => string) | null = null;
const enter = (): void => void stand?.('funfair');

type Mesh = (s: Stage, flats: StageArt['flats'], full: boolean) => BufferGeometry;
/** The Garden's builder, fetched with the Funfair's pictures (asked for only where the Funfair plays). */
let build: Mesh | null = null;

export const FUNFAIR_STAGE: PlaceStage = {
  id: 'funfair',
  enter,
  art: async () => {
    const [{ loadStageArt }, { stageGeometry }, { setStagePlace }] = await Promise.all([
      import('../../diorama/stageArt'),
      import('../../diorama/stageMesh'),
      import('../stagePlace'),
    ]);
    stand = setStagePlace;
    setStander(setStagePlace);
    enter();
    build = stageGeometry;
    return loadStageArt();
  },
  geometry: (s, full, art) => {
    enter();
    if (!build) throw new Error('the Funfair stage was asked for before its art');
    return build(s, art.flats, full);
  },
  air: GARDEN_AIR,
};
