/** The sling's pull read through the bottom gesture-safe band: `pullFrom` with the band's re-reading. */

import { pullFrom, type Pt, type Pull } from '../controls/slingRules';
import type { PullLimits } from '../controls/pullMap';
import { bottomSafeTop, view } from './bottomSafe';
import { edgeLimits, safePull } from './bottomSafeRules';
import { touchBandLimits, touchEdgeLimits } from './touchRoom';
import { withFingerAngle } from '../touchfix/fingerWiden';
import { softCurve } from '../softpull/softpullRules';

export type { Pt, Pull, SlingPlanReadout } from '../controls/slingRules';

/** `pullFrom(anchor, pt, forgiving, limits)`, with no part of a full pull needing a finger in the band. */
export function safePullFrom(
  anchor: Pt,
  pt: Pt,
  forgiving: boolean,
  limits: PullLimits,
  touch = false,
): Pull {
  const top = bottomSafeTop();
  if (top === null)
    return pullFrom(
      anchor,
      pt,
      forgiving,
      softCurve(
        withFingerAngle(
          touch
            ? touchEdgeLimits(anchor.y, view.bottom, Math.min(view.width, view.height), limits)
            : edgeLimits(anchor.y, view.bottom, limits),
          touch,
        ),
        touch,
      ),
    );
  const s = safePull(anchor, pt, limits, top);
  const l = touch
    ? touchBandLimits(s.limits, limits.fullPx, Math.min(view.width, view.height))
    : s.limits;
  return pullFrom(s.anchor, s.pt, forgiving, softCurve(withFingerAngle(l, touch), touch));
}
