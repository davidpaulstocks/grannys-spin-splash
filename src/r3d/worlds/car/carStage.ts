/** The Car's row in `worlds/placeStages.ts`: its pictures are baked at load, its cabin is built by its own geometry, and the road goes by in its windscreen. */

import type { StageArt } from '../../diorama/stageArt';
import type { PlaceStage } from '../placeStages';
import { bakeCabin, bakeFloor, bakeLining } from './carBake';
import { carGeometry } from './carGeometry';
import { carLife } from './carLife';
import { CAR_AIR } from './car.data';

async function carArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeLining(k), grass: bakeFloor(k), props: bakeCabin(k), look: null };
}

export const CAR_STAGE: PlaceStage = {
  id: 'car',
  art: carArt,
  geometry: carGeometry,
  air: CAR_AIR,
  life: carLife,
};
