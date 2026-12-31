/** When the world-change cover may go (pure, unit-tested). */

import { WORLDFLASH } from '../../../worldflash/worldflash.data';

/**
 * True once the cover may fade: the stage has been seen to start over (`sawLow`: the old scene's stage is gone) and is
 * now shown, and the minimum has passed; or the cap has passed, whatever is ready.
 */
export function curtainMayGo(ageMs: number, sawLow: boolean, stageShare: number): boolean {
  if (ageMs >= WORLDFLASH.capMs) return true;
  return ageMs >= WORLDFLASH.minMs && sawLow && stageShare >= WORLDFLASH.shownShare;
}

/** Whether a change of world needs the cover: the way there is 3D (the stage is wanted) and the feature is on. */
export function curtainWanted(on: boolean, stageWanted: boolean): boolean {
  return on && stageWanted;
}
