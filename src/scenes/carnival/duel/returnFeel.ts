/** What a return is allowed on this device (pure, unit-tested; package D6): the world's hold, the beat of slow motion and the rings. */

import type { FeelTier } from '../../../systems/feelTier';
import { RETURN_FEEL, RETURN_RING } from './duel.data';

export interface ReturnFeel {
  readonly holdMs: number;
  readonly slowMs: number;
  /** The white ring across at its end, px. */
  readonly ringPx: number;
  readonly buzzMs: number;
}

/** `slowPage`: its frames are too slow to hold one. The full feel alone has slow motion; the least has only a small ring. */
export function returnFeel(perfect: boolean, tier: FeelTier, slowPage: boolean): ReturnFeel {
  const F = RETURN_FEEL;
  const holds = tier === 'full' && !slowPage;
  const { plainPx, perfectPx, minPx } = RETURN_RING;
  return {
    holdMs: holds ? (perfect ? F.perfectHoldMs : F.holdMs) : 0,
    slowMs: holds && perfect ? F.perfectSlowMs : 0,
    ringPx: Math.min(perfect ? perfectPx : plainPx, tier === 'min' ? minPx : Infinity),
    buzzMs: perfect ? F.perfectBuzzMs : F.buzzMs,
  };
}
