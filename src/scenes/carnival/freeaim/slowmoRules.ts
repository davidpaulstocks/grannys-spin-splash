/** When a flight slows (pure, unit-tested): only a bomb predicted to hit a creature, in its last stretch, eased in and out. */

import { SLOWMO_CUT } from '../fastfirst/fastfirst.data';
import { directNow } from '../fastfirst/fastFirst';
import { SLOWMO, SLOWMO_HIT_ONLY } from './freeaim.data';
import { fixesOn } from './freeaimRules';

const smooth = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/** True when a flight may slow at all: it follows a creature (`id`) and the same prediction the cue uses says it will meet it. */
export const slowDue = (id: number | null, predictedHit: boolean): boolean =>
  id !== null && predictedHit;

/**
 * The share of its pace a flight keeps with `remainingMs` to go to contact: 1 outside the window (the window is `SLOWMO.maxMs`,
 * never under `minMs` however short the flight), easing down to `SLOWMO.speed` and back up a little before contact.
 */
export function slowShare(remainingMs: number, flightMs: number): number {
  const window = Math.max(SLOWMO.minMs, Math.min(SLOWMO.maxMs, flightMs * 0.6));
  if (remainingMs <= 0 || remainingMs >= window) return 1;
  const t = 1 - remainingMs / window;
  const dip = smooth(t / SLOWMO.easeIn) * (1 - smooth((t - (1 - SLOWMO.easeOut)) / SLOWMO.easeOut));
  return 1 - (1 - SLOWMO.speed) * (1 - SLOWMO_CUT * directNow()) * dip;
}

/** The pace multiple for a flight this frame: `old` (the throw-away pace) with the switch off, else the hit-only slow-mo. */
export function paceFor(
  id: number | null,
  predictedHit: boolean,
  remainingMs: number,
  flightMs: number,
  old: number,
): number {
  if (!SLOWMO_HIT_ONLY || !fixesOn()) return old;
  return slowDue(id, predictedHit) ? slowShare(remainingMs, flightMs) : 1;
}
