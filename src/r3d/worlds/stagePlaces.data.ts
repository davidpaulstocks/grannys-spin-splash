/**
 * The places that stand in 3D (the diorama). A world adds ONE row here and one row in `placeStages.ts`
 * (see docs/WORLD_KITCHEN_2026-12-30.md for the steps). The Garden is the original and has its own pipeline;
 * every other place is built by its row in `placeStages.ts`. Kept apart from that registry so that
 * the flag code does not load any world's painting code.
 */

import { featureOn } from '../../systems/featureSwitch';
import { BOWLING_PARAM } from './bowling/bowling.data';
import { DISCO_STAGE_PARAM } from './disco/disco.data';
import { KITCHEN_PARAM } from './kitchen/kitchen.data';
import { OFFICE_PARAM } from './office/office.data';
import { STADIUM_PARAM, STADIUM_STAGE_ON } from './stadium/stadiumGate.data';
import { TOYSTAGE_PARAM } from './toyshop/toyshop.data';
import { STAGE_WORLDS_PARAM } from './stageWorlds.data';
import { WORKSHOP_PARAM } from './workshop/workshop.data';

/** The kill switch of each place's stage: `?<param>=0` (test-link builds) puts that place back to its painted picture. The Garden's is `?diorama=0`. One row a world; every switch is listed here and in docs/WORLDS_TEMPLATE_2026-12-30.md. */
export const STAGE_SWITCH: Readonly<Record<string, string | null>> = {
  garden: null,
  kitchen: KITCHEN_PARAM,
  toyshop: TOYSTAGE_PARAM,
  workshop: WORKSHOP_PARAM,
  funfair: STAGE_WORLDS_PARAM,
  office: OFFICE_PARAM,
  bowling: BOWLING_PARAM,
  disco: DISCO_STAGE_PARAM,
  ...(STADIUM_STAGE_ON ? { stadium: STADIUM_PARAM } : {}),
};

export const STAGE_PLACES: readonly string[] = Object.keys(STAGE_SWITCH);

/** Places whose stage is a still picture shown while it loads (only the Garden has painted stills). */
/** The places with painted bushes and trees to hide behind (`Occluders`); a place without them has none, not the Garden's. */
export const COVER_PLACES: readonly string[] = ['garden'];

export const STILL_PLACES: readonly string[] = ['garden'];

export const inStagePlaces = (placeId: string | undefined): boolean =>
  placeId !== undefined &&
  Object.hasOwn(STAGE_SWITCH, placeId) &&
  (STAGE_SWITCH[placeId] === null || featureOn(STAGE_SWITCH[placeId] as string, true));
