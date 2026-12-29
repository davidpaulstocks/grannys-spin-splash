/** The places other than the Garden that have a stage of their own: one row each (its switch, and how its art is made, fetched only when it is played). */

import type { StageArt } from '../diorama/stageArt';
import { toyStageOn } from './toyshop/toySwitch';

export interface WorldStage {
  readonly on: () => boolean;
  readonly art: () => Promise<StageArt>;
}

export const WORLD_STAGES: Readonly<Record<string, WorldStage>> = {
  toyshop: { on: toyStageOn, art: () => import('./toyshop/toyStage').then((m) => m.toyArt()) },
};

/** Whether `placeId` has a stage of its own that is switched on. */
export const worldStageOn = (placeId: string | undefined): boolean =>
  placeId !== undefined && Object.hasOwn(WORLD_STAGES, placeId) && !!WORLD_STAGES[placeId]?.on();
