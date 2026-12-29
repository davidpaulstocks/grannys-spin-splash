/** The session's tier: measured once, kept in the page's session, read wherever the 3D decides how much of itself to be. `?tier=full|reduced|flat` holds one in a test link. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { featureOn } from '../../systems/featureSwitch';
import { TIER, TIERS_ON, type Tier } from './quality.data';
import { asTier, lowerOf, tierFor } from './tierRules';

let kept: Tier | null = null;
let probed = false;

export const tiersOn = (): boolean => featureOn('tier', TIERS_ON);

function held(): Tier | null {
  return TEST_LINKS_ENABLED ? asTier(new URLSearchParams(pageSearch()).get('tier')) : null;
}

/** The browser may refuse storage (a private window, a blocked frame): then the page alone remembers. */
function recall(): Tier | null {
  try {
    return asTier(sessionStorage.getItem(TIER.key));
  } catch {
    return null;
  }
}

function store(t: Tier): void {
  try {
    sessionStorage.setItem(TIER.key, t);
  } catch {
    // Remembered by the page alone.
  }
}

/** What to draw now: full until something has been measured. */
export function tierNow(): Tier {
  if (!tiersOn()) return 'full';
  kept ??= recall();
  return held() ?? kept ?? 'full';
}

/** The watch's first window closed at `fps`: the probe's answer, or null when the probe has been (or a link holds the tier). */
export function probe(fps: number): Tier | null {
  if (!tiersOn() || probed || held()) return null;
  probed = true;
  const t = lowerOf(tierNow(), tierFor(fps));
  keepTier(t);
  return t;
}

/** The old watch stepped the picture down later on: remembered too, so the next world starts there. */
export function keepTier(t: Tier): void {
  if (!tiersOn() || held()) return;
  kept = lowerOf(tierNow(), t);
  store(kept);
}

/** Forgets the session (tests). */
export function resetTier(): void {
  kept = null;
  probed = false;
  try {
    sessionStorage.removeItem(TIER.key);
  } catch {
    // Nothing was kept.
  }
}
