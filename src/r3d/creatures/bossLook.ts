/** Which scarecrow model stands in, and how he holds himself (pure, unit-tested). */

import { featureOn } from '../../systems/featureSwitch';
import { BOSSLOOK, BOSSLOOK_ON } from './bossLook.data';

export const bosslookOn = (): boolean => featureOn('bosslook', BOSSLOOK_ON);

/** The model for Baron Crow-Bar (a pure choice over the switch). */
export function bossModelId(on: boolean = bosslookOn()): 'crow_bar' | 'crow_bar_v1' {
  return on ? BOSSLOOK.model : BOSSLOOK.legacy;
}

/** The extra roll of a hit rocking him on his post: zero at rest, damped as the hit's `squash` falls from 1 to 0. */
export function joltRoll(squash: number, ageS: number, hz: number, roll: number): number {
  return roll * Math.max(0, Math.min(1, squash)) * Math.sin(ageS * hz * Math.PI * 2);
}
