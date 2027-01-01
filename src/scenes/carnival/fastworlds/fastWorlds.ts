/** Which worlds are the one-minute ones, and which open with no warning from the villain (pure but for the save; unit-tested). */

import { featureOn } from '../../../systems/featureSwitch';
import { ARC } from '../arc.data';
import { stageOf } from '../wheel/stage';
import { FASTWORLDS_ON, FASTWORLDS_PARAM, FAST_STAGES } from './fastWorlds.data';

let forced: boolean | null = null;

/** Set by the tests that hold the older, longer worlds' numbers (null: the real switch). */
export function forceFastWorlds(on: boolean | null): void {
  forced = on;
}

export const fastWorldsOn = (): boolean => forced ?? featureOn(FASTWORLDS_PARAM, FASTWORLDS_ON);

/** Whether `placeId` is a two-crowd world now. */
export function fastWorld(placeId: string): boolean {
  const i = stageOf(placeId);
  return i >= FAST_STAGES.from && i <= FAST_STAGES.to && fastWorldsOn();
}

/** Whether `placeId` opens at once: every world after a player's first. */
export const opensAtOnce = (placeId: string): boolean => stageOf(placeId) > 0 && fastWorldsOn();

/** The cage's story clock in a world that opens at once: it hangs in its corner from the first frame. */
export const cagedFromStart = (roundMs: number): number => ARC.dropAtMs + ARC.dropMs + roundMs;
