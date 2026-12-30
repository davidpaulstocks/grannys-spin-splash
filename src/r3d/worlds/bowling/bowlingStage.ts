/** The Bowling Alley's row in `worlds/placeStages.ts`: its pictures are baked at load, its set is built by its own geometry, and a lonely bowler plays the far lane. */

import type { StageArt } from '../../diorama/stageArt';
import type { PlaceStage } from '../placeStages';
import { bakeBoards, bakeBowlAtlas, bakeWall } from './bowlBake';
import { bowlGeometry } from './bowlGeometry';
import { bowlLife } from './bowlLife';
import { BOWLING_AIR } from './bowling.data';

async function bowlArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeWall(k), grass: bakeBoards(k), props: bakeBowlAtlas(k), look: null };
}

export const BOWLING_STAGE: PlaceStage = {
  id: 'bowling',
  art: bowlArt,
  geometry: bowlGeometry,
  air: BOWLING_AIR,
  life: bowlLife,
};
