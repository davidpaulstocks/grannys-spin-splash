/** Which place the diorama stands up: the Garden, or any place with a row in `stageWorlds.data.ts` (pure over its inputs, unit-tested). */

import { AIR, ART, FENCE, FLOOR, PARTS, SKY_BOX, STILLS, TALL, WIDE, WILD } from '../diorama/diorama.data';
import { COVER_PICS, COVER_PLACES } from '../diorama/occluder.data';
import { MOTION, PROPS_TALL, PROPS_WIDE } from '../diorama/props.data';
import { COVER_BOXES, PROP_BOXES, PROPS_SIZE } from '../diorama/propsAtlas.data';
import { DAPPLE, FLOATERS, GRADE, MIST, SCREEN, SKY_BANDS, SUN } from '../look/air/air.data';
import { PALETTE } from '../look/life/life.data';
import { applyOverlay, overlayPlace, type Slots } from './overlay';
import { STAGE_WORLDS, STAGE_WORLDS_ON } from './stageWorlds.data';

/** Everything a place's row may replace (the data objects the stage reads). */
const SLOTS: Slots = {
  ART, STILLS, PARTS: PARTS as unknown as unknown[], SKY_BOX, FLOOR, AIR, FENCE,
  TALL: TALL as unknown as unknown[], WIDE: WIDE as unknown as unknown[], WILD,
  COVER_PICS, COVER_PLACES, MOTION, PROPS_TALL: PROPS_TALL as unknown as unknown[],
  PROPS_WIDE: PROPS_WIDE as unknown as unknown[], COVER_BOXES, PROP_BOXES, PROPS_SIZE,
  SKY_BANDS: SKY_BANDS as unknown as unknown[], GRADE, SUN, DAPPLE, MIST, FLOATERS, SCREEN, PALETTE,
};

/** Whether the diorama has a stage for `placeId`. */
export const hasStage = (placeId: string | undefined, on: boolean = STAGE_WORLDS_ON): boolean =>
  placeId === 'garden' || (on && !!placeId && Object.hasOwn(STAGE_WORLDS, placeId));

/** Stands `placeId` up on the data (the Garden's own for a place with no row). Call before anything reads them. */
export function setStagePlace(placeId: string | undefined): string {
  const id = placeId && hasStage(placeId) ? placeId : 'garden';
  applyOverlay(SLOTS, id, id === 'garden' ? null : (STAGE_WORLDS[id] ?? null));
  return id;
}

/** The place stood up now (the Garden before any call). */
export const stagePlace = (): string => overlayPlace() || 'garden';
