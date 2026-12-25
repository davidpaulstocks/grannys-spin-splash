/** Whether a scene of `placeId` is about to open the first-ten way (read before the scene's extras are built). */

import { saveManager } from '../../../systems/SaveManager';
import { coldOpenOn } from '../coldopen/coldOpenArm';
import { isFirstLaunch } from '../resume';
import { first10Eligible, wave1Quota } from './first10Rules';
import { first10Used } from './first10State';

export function first10Pending(placeId: string): boolean {
  return coldOpenOn() && first10Eligible(placeId, isFirstLaunch(saveManager.load()), first10Used());
}

/** Wave `inRound` of lap `round`'s quota: the first wave of a first-ten Garden is fuller, so it lasts into the surge. */
export function first10Quota(
  placeId: string,
  inRound: number,
  round: number,
  quota: number,
): number {
  return wave1Quota(quota, inRound, round, first10Pending(placeId));
}
