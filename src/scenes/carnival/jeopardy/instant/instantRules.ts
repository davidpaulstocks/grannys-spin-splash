/** What an instant retry does to the wave (pure, unit-tested). */

import { featureOn } from '../../../../systems/featureSwitch';
import type { FlowSetup } from '../../waves/WaveFlow';
import { INSTANT, INSTANT_ON } from './instant.data';

/** Whether knock-out number `kos` in this place goes straight on, with no card. */
export function instantRetry(
  kos: number,
  on: boolean = featureOn('instant', INSTANT_ON),
  cardAfter: number = INSTANT.cardAfterKos,
): boolean {
  return on && (cardAfter <= 0 || kos < cardAfter);
}

/** The same wave from its beginning: no intro, a little shorter each time, its first few at once. */
export function againSetup(s: FlowSetup): FlowSetup {
  const least = Math.min(s.quota, INSTANT.quotaLeast);
  const quota = Math.max(least, Math.round(s.quota * INSTANT.quotaShare));
  return {
    ...s,
    quota,
    introHoldMs: 0,
    openBurst: Math.min(quota, Math.max(s.openBurst, INSTANT.openBurst)),
  };
}
