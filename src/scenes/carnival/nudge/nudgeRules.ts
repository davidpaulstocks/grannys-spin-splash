/** When the pull hand comes back (`nudge.data.ts`), as a pure rule. */

import { NUDGE } from './nudge.data';

export interface NudgeClock {
  /** Ms of play in this world (paused time not counted). */
  readonly playedMs: number;
  /** The player's own throws so far, and when the last was (ms of play). */
  readonly shots: number;
  readonly lastShotMs: number;
  /** When the hand last came back (ms of play; -Infinity: never). */
  readonly shownAtMs: number;
}

/** True when the hand should come back now. */
export function nudgeDue(c: NudgeClock, n: typeof NUDGE = NUDGE): boolean {
  if (c.shots < 1 || c.playedMs >= n.windowMs) return false;
  if (c.playedMs - c.lastShotMs < n.idleMs) return false;
  return c.playedMs - c.shownAtMs >= n.everyMs;
}
