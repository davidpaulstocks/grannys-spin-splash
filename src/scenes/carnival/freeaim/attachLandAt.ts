/** Tells each plain bolt where it lands, so it flies over creatures that are not at the landing (the cue's rule). One hook from the depth-firing attach. */

import { BOLT_OVERSHOOT } from '../carnival.data';
import { aimedDistance } from '../launchers/flight/flightTimeRules';
import type { DepthFire } from '../depthfire/DepthFire';
import { cuePickOn } from './depthPick';

/** Wraps `live.launch`: after it, a bolt it flies (not a cage shot, not on a named prize) is given its landing. */
export function attachLandAt(live: DepthFire): void {
  const launch = live.launch.bind(live);
  live.launch = (b, l, shots, things) => {
    delete b.landAt;
    if (cuePickOn() && !b.cageOnly && b.onlyId === undefined && shots > 0) {
      const way = aimedDistance(b.left, !!b.exact, BOLT_OVERSHOOT);
      b.landAt = { x: b.x + Math.cos(b.angle) * way, y: b.y + Math.sin(b.angle) * way };
    }
    launch(b, l, shots, things);
  };
}
