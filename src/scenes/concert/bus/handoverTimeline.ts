/** The hand-over's timeline (pure, unit-tested): how long from the third padlock to the next place being playable. */

import { SKIP_SPEED } from './busMap.data';
import { ridePhases } from './busTimeline';
import { HANDOVER_TAP_FROM_MS } from './handover.data';
import { CLIMAX_MAX_MS } from '../padlock.data';

/** What decides a hand-over's length. */
export interface HandoverCase {
  /** The first ride of a session (a little slower). */
  readonly first: boolean;
  /** The place's chest stands on the road. */
  readonly chest: boolean;
  /** The place-complete card's length (`lingerMs`). */
  readonly lingerMs: number;
  /** When a press speeds the ride up, ms after the ride opened; null for none. */
  readonly pressAtMs: number | null;
  /** Ms the third padlock's climax lasts (at most `CLIMAX_MAX_MS`). */
  readonly climaxMs?: number;
}

/** The ride alone, ms from its first frame to the next place being playable (the overlay clear). */
export function rideMs(c: HandoverCase): number {
  const phases = { ...ridePhases(c.chest, c.first), linger: c.lingerMs };
  const total = Object.values(phases).reduce((sum, ms) => sum + ms, 0);
  if (c.pressAtMs === null) return total;
  const at = Math.max(c.pressAtMs, HANDOVER_TAP_FROM_MS);
  // What is left when the press lands runs SKIP_SPEED times as fast.
  return at >= total ? total : at + (total - at) / SKIP_SPEED;
}

/** The whole hand-over: the climax, then the ride. */
export function handoverMs(c: HandoverCase): number {
  return Math.min(c.climaxMs ?? CLIMAX_MAX_MS, CLIMAX_MAX_MS) + rideMs(c);
}

/** The ms from the ride's first frame at which the next place's first seats start to play (the last leg of the road begins). */
export function bandStartsAtMs(c: HandoverCase): number {
  const p = ridePhases(c.chest, c.first);
  return p.fadeIn + c.lingerMs + p.toChest + p.chest;
}
