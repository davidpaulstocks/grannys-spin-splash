/** The Concert's padlock rules (pure, unit-tested): what a full band sets off, when a padlock waits, where it hangs. */

import { padlockForAct, padlockSpot, type Pt } from '../show/cageRules';
import { PADLOCKS } from './concert.data';
import { nextMilestone, padlockDue } from './concertRules';
import { CLIMAX_SKIP_MS } from './padlock.data';

/** What the whole band playing at once sets off: a plain Splash Frenzy, a padlock breaking, or the climax (the last padlock). */
export type FullBandMoment = 'frenzy' | 'padlock' | 'climax';

/** What a full band of `seated` musicians sets off in a place of `totalSeats` with `padlocks` broken. */
export function fullBandMoment(
  totalSeats: number,
  seated: number,
  padlocks: number,
  placeId?: string,
  playing: number = seated,
  forgive = 0,
): FullBandMoment {
  if (!padlockDue(totalSeats, seated, playing, padlocks, placeId, forgive)) return 'frenzy';
  return padlocks >= PADLOCKS - 1 ? 'climax' : 'padlock';
}

/** True while the next padlock only waits for the whole band to play at once (the band is big enough). */
export function padlockWaiting(
  totalSeats: number,
  seated: number,
  padlocks: number,
  placeId?: string,
): boolean {
  const mark = nextMilestone(totalSeats, padlocks, placeId);
  return mark !== null && seated >= mark;
}

/** Where padlock `n` (0 to 2) hangs on a cage whose bottom centre is at (x, footY). */
export function padlockPoint(
  cage: {
    readonly x: number;
    readonly footY: number;
    readonly cageWidth: number;
    readonly cageHeight: number;
  },
  n: number,
): Pt {
  const at = padlockSpot(padlockForAct(n), cage.cageWidth, cage.cageHeight);
  return { x: cage.x + at.x, y: cage.footY + at.y };
}

/** The middle of the band: where the comet sets off from. */
export function bandCentre(points: readonly Pt[], fallback: Pt): Pt {
  if (points.length === 0) return fallback;
  const sum = points.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
}

/** Whether a press now skips the climax: a second after it began, once. */
export function climaxSkippable(sinceMs: number, skipped: boolean): boolean {
  return !skipped && sinceMs >= CLIMAX_SKIP_MS;
}

/**
 * True while the band is one short of the whole (or whatever `forgive` allows) with a padlock due:
 * the moment that counts as the full band for a newcomer who has not broken a padlock yet.
 */
export function forgivenFull(seated: number, full: number, forgive: number): boolean {
  return forgive > 0 && seated >= 2 && full >= seated - forgive;
}
