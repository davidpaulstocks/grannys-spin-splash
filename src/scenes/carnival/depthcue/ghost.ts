/** The bomb ghost where a depth-cued arc ends: small and far, bigger and near, warm when it would reach something. */

import { COLOUR } from '../../../utils/colour';
import { LOCK_SCALE } from '../controls/lock/lockArt';
import { marksLean } from '../hitfeel/throw/throwRules';
import { depthFire } from '../depthfire/DepthFire';
import { CUE } from './depthcue.data';
import { depthCueOn, ghostScale } from './cueRules';
import { heatHook } from '../meterheat/heatHook';

/** Its look at `end`, or null when the cue is off or this is not depth firing (a creature lock keeps its own bomb). */
export function ghostAt(
  hot: boolean,
  onBody: boolean,
): { scale: number; alpha: number; tint: number } | null {
  const at = depthFire.live?.landing;
  if (!at || onBody || !depthCueOn()) return null;
  return {
    scale: LOCK_SCALE * 1.9 * ghostScale(at.u),
    alpha: marksLean() ? 0 : CUE.ghostAlpha,
    tint: heatHook.colour ?? (hot ? COLOUR.sunnyGold : 0xffffff),
  };
}
