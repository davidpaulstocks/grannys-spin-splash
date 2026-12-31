/**
 * The places that stand in 3D (the diorama). A world adds ONE row here and one row in `placeStages.ts`
 * (see docs/WORLDS_TEMPLATE_2026-12-30.md for the steps). The Garden is the original and has its own pipeline;
 * every other place is built by its row in `placeStages.ts`. Kept apart from that registry so that
 * the flag code does not load any world's painting code.
 */

import { featureOn } from '../../systems/featureSwitch';
import { packs } from './packState';

/** The kill switch of each place's stage: `?<param>=0` (test-link builds) puts that place back to its painted picture. The Garden's is `?diorama=0`. One row a world, written out here (never imported from the place's own files, which are fetched only where it is played); taking the row out takes the stage away for good. Every switch is listed here and in docs/WORLDS_TEMPLATE_2026-12-30.md. */
export const STAGE_SWITCH: Readonly<Record<string, string | null>> = {
  garden: null,
  kitchen: 'kitchen',
  toyshop: 'toystage',
  workshop: 'workshop',
  funfair: 'stageworlds',
  office: 'officestage',
  bowling: 'bowlingstage',
  disco: 'discostage',
  stadium: 'stadiumstage',
  cricket: 'cricketstage',
  car: 'carstage',
  train: 'trainstage',
  saloon: 'saloonstage',
  desert: 'desertstage',
  jungle: 'junglestage',
  dino: 'dinostage',
  beach: 'beachstage',
  speedboat: 'speedboatstage',
  sea: 'seastage',
  castle: 'castlestage',
  haunted: 'hauntedstage',
  space: 'spacestage',
  ship: 'shipstage',
  mountains: 'mountainsstage',
  antarctica: 'antarcticastage',
};

export const STAGE_PLACES: readonly string[] = Object.keys(STAGE_SWITCH);

/** Places whose stage is a still picture shown while it loads (only the Garden has painted stills). */
/** The places with painted bushes and trees to hide behind (`Occluders`); a place without them has none, not the Garden's. */
export const COVER_PLACES: readonly string[] = ['garden'];

export const STILL_PLACES: readonly string[] = ['garden'];

/** Whether `placeId` stands in 3D: its row, its switch, and its pack (a place that opened without its gang is the painted one). */
export const inStagePlaces = (placeId: string | undefined): boolean =>
  placeId !== undefined &&
  placeId !== packs.without &&
  Object.hasOwn(STAGE_SWITCH, placeId) &&
  (STAGE_SWITCH[placeId] === null || featureOn(STAGE_SWITCH[placeId] as string, true));
