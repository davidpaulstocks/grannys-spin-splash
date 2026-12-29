/** A finger's full pull where the screen's foot is close (pure, unit-tested): never a flick, and eased when it cannot be long. */

import type { PullLimits } from '../controls/pullMap';
import { BOTTOM_SAFE } from './bottomSafe.data';
import { TOUCH_ROOM } from '../pullfeel/pullfeel.data';
import { REACH } from '../freeaim/freeaim.data';
import { fingerFullPull, fixesOn } from '../freeaim/freeaimRules';

/**
 * The limits for a finger pressed at `anchorY` with the view `bottom` below it and `side` its shorter side. A press with room for the
 * whole pull is unchanged; a lower one has a full pull of at least `minFullFrac` of the side (so it needs real travel, and from the very
 * bottom reaches about half power or more at the glass's edge), eased by `curve` so the depth steps spread over the travel there is.
 */
export function touchEdgeLimits(
  anchorY: number,
  bottom: number,
  side: number,
  limits: PullLimits,
  on: boolean = TOUCH_ROOM.on,
): PullLimits {
  if (!on) return limits;
  const room = Math.max(BOTTOM_SAFE.shortestFullPx, bottom - BOTTOM_SAFE.edgePadPx - anchorY);
  if (room >= limits.fullPx) return limits;
  const fullPx = fixesOn()
    ? fingerFullPull(room, side, limits.fullPx)
    : Math.min(
        limits.fullPx,
        Math.min(room * TOUCH_ROOM.maxRoomMul, Math.max(room, side * TOUCH_ROOM.minFullFrac)),
      );
  return {
    minPx: Math.min(limits.minPx, fullPx * BOTTOM_SAFE.deadShare),
    fullPx,
    curve: fixesOn() ? REACH.touchCurve : TOUCH_ROOM.curve,
  };
}

/** The same floor and easing for a finger in a view with a bottom safe band (upright phones), where the room above the band was the whole pull. */
export function touchBandLimits(
  limits: PullLimits,
  fullAsked: number,
  side: number,
  on: boolean = TOUCH_ROOM.on,
): PullLimits {
  if (!on || limits.fullPx >= fullAsked) return limits;
  const fullPx = fixesOn()
    ? fingerFullPull(limits.fullPx, side, fullAsked)
    : Math.min(
        fullAsked,
        Math.min(
          limits.fullPx * TOUCH_ROOM.maxRoomMul,
          Math.max(limits.fullPx, side * TOUCH_ROOM.minFullFrac),
        ),
      );
  return {
    minPx: Math.min(limits.minPx, fullPx * BOTTOM_SAFE.deadShare),
    fullPx,
    curve: fixesOn() ? REACH.touchCurve : TOUCH_ROOM.curve,
  };
}
