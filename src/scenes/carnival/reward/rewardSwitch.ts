/** The reward sequence's kill switch and the owner's choices behind it: with the switch off, each one gives today's answer. */

import { featureOn } from '../../../systems/featureSwitch';
import {
  LEVEL_ON,
  PADLOCKS,
  PICK_ON,
  REWARD_PARAM,
  REWARD_V2_ON,
  RUNGS_PER_WORLD,
  WHEEL_FOR_ALL,
} from './reward.data';

let forced: boolean | null = null;
let read: boolean | null = null;

/** Whether the new win and wheel plays (`REWARD_V2_ON`, and `?reward2=0` in test-link builds), read once a page. */
export function rewardOn(): boolean {
  return forced ?? (read ??= featureOn(REWARD_PARAM, REWARD_V2_ON));
}

/** Forces the switch (tests and debug hooks only); null gives it back. */
export function setReward(on: boolean | null): void {
  forced = on;
}

/** Whether padlocks exist on the cage and the bar. */
export const padlocksOn = (): boolean => !rewardOn() || PADLOCKS;

/** Whether the two launcher cards may be offered (`pick/`'s own switch still applies). */
export const pickAllowed = (): boolean => !rewardOn() || PICK_ON;

/** Whether the level bar may show (`level/`'s own switch still applies). */
export const levelAllowed = (): boolean => !rewardOn() || LEVEL_ON;

/** Whether the wheel plays for every player whatever arm was dealt (the wheel's own kill switch still applies). */
export const wheelForAll = (): boolean => rewardOn() && WHEEL_FOR_ALL;

/** Rungs the blaster of a killing blow climbs. */
export const rungsPerWorld = (): number => (rewardOn() ? RUNGS_PER_WORLD : 1);
