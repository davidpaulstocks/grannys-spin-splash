/** The sling's pull read through the bottom gesture-safe band: `pullFrom` with the band's re-reading. */

import { pullFrom, type Pt, type Pull } from '../controls/slingRules';
import type { PullLimits } from '../controls/pullMap';
import { bottomSafeTop } from './bottomSafe';
import { safePull } from './bottomSafeRules';

export type { Pt, Pull, SlingPlanReadout } from '../controls/slingRules';

/** `pullFrom(anchor, pt, forgiving, limits)`, with no part of a full pull needing a finger in the band. */
export function safePullFrom(anchor: Pt, pt: Pt, forgiving: boolean, limits: PullLimits): Pull {
  const s = safePull(anchor, pt, limits, bottomSafeTop());
  return pullFrom(s.anchor, s.pt, forgiving, s.limits);
}
