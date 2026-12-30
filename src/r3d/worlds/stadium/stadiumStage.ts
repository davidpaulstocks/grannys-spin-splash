/**
 * The Stadium's row of `worlds/placeStages.ts`. The set itself (geometry, painting, life) is a file of its own that is fetched when the
 * place is played, so it adds nothing to the first download; a set that cannot be fetched fails the art, and the painted backdrop stays.
 */

import type { PlaceStage } from '../placeStages';
import { STADIUM_AIR } from './stadiumGate.data';

type StadiumSet = typeof import('./stadiumSet');
let set: StadiumSet | null = null;
/** The art is always asked for first (`stageArt`), so by the time the stage or its life is built the set is here. */
const here = (): StadiumSet => {
  if (!set) throw new Error('the stadium set was asked for before its art');
  return set;
};

export const STADIUM_STAGE: PlaceStage = {
  id: 'stadium',
  art: async () => {
    set = await import('./stadiumSet');
    return set.stadiumArt();
  },
  geometry: (s, full) => here().stadiumGeometry(s, full),
  air: STADIUM_AIR,
  life: (scene, sparks, low) => here().stadiumLife(scene, sparks, low),
};
