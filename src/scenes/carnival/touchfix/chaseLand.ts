/**
 * A finger's bomb that is chasing a creature counts that creature as "at the landing" all the way down. The cue-pick rule flies a
 * bomb over any creature not near the landing it was thrown at; a creature that walked off that spot was then skipped even when the
 * bomb had followed it and touched it. For a finger the bomb's own target is never flown over.
 */

import type { DepthFire } from '../depthfire/DepthFire';
import { BOLT_SPEED } from '../carnival.data';
import type { CarnivalFire } from '../CarnivalFire';
import { attachLandCatch } from './landCatch';
import type { Hittable } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { TOUCHFIX } from './touchfix.data';
import { fixing, logicalFor } from './touchfixRules';

/** The creature a finger's tap was drawn onto, while its bomb is being set off: that bomb chases it. */
export const touchChase: { id: number | null } = { id: null };

/**
 * The creature a finger's pulled bomb is meant for: the one whose body (now, or when the bomb arrives) is nearest the landing, if it
 * is within a finger's pad of it. The plain chase takes only a creature the landing is on, and a thumb cannot hold a ring on a mover.
 */
export function pulledTarget(
  spot: { x: number; y: number },
  secs: number,
  things: readonly Hittable[],
  foresee: (h: Hittable, s: number) => { x: number; y: number },
  pad: number = logicalFor(TOUCHFIX.pullPadCssPx),
): number | null {
  let best: number | null = null;
  let least = pad;
  for (const h of things) {
    if (h.kind !== 'target' || !h.ref) continue;
    const then = foresee(h, secs);
    const off = Math.min(Math.hypot(then.x - spot.x, then.y - spot.y), Math.hypot(h.x - spot.x, h.y - spot.y)) - h.r;
    if (off < least) {
      least = off;
      best = h.id;
    }
  }
  return best;
}

/** Wraps `live.steer`: before each frame of a chase, the chased creature's present spot is the bomb's landing. */
export function attachChaseLand(live: DepthFire, fire?: CarnivalFire): void {
  if (fire) attachLandCatch(live, fire);
  const launch = live.launch.bind(live);
  live.launch = (b, l, shots, things) => {
    launch(b, l, shots, things);
    const chase = touchChase.id === null ? undefined : live.flights.get(b)?.chase;
    if (chase) chase.id = touchChase.id;
    const f = live.flights.get(b);
    if (touchChase.id === null && fixing() && f?.chase && f.chase.id === null && !b.cageOnly) {
      const spot = { x: f.from.x + Math.cos(b.angle) * f.way, y: f.from.y + Math.sin(b.angle) * f.way };
      const secs = f.way / (BOLT_SPEED * (b.speed ?? 1));
      f.chase.id = pulledTarget(spot, secs, things, depthFire.live?.place.foresee ?? ((h) => h), logicalFor(TOUCHFIX.pullPadCssPx));
    }
  };
  const steer = live.steer.bind(live);
  live.steer = (b, things, dt) => {
    const id = fixing() ? live.flights.get(b)?.chase?.id : null;
    const h = id === null || id === undefined ? undefined : things.find((t) => t.id === id);
    if (h) b.landAt = { x: h.x, y: h.y };
    return steer(b, things, dt);
  };
}
