/**
 * The live hand-over's timeline (pure, unit-tested): from the third padlock's climax to the next
 * place being live and playable, and how long the strip over it lasts. Times in ms after the
 * overlay opens (the climax is before that and unchanged).
 */

import { CLIMAX_MAX_MS } from '../padlock.data';
import { LIVE_PRESS_FROM_MS, LIVE_SKIP_SPEED, STRIP_PHASES } from './live.data';

/** What decides a hand-over's length. */
export interface LiveCase {
  /** The stamp's length (`lingerMs`). */
  readonly stampMs: number;
  /** Ms until the next place is built and ready (it builds from the first frame, hidden). */
  readonly buildMs: number;
  /** When a press lands, ms after the overlay opened; null for none. */
  readonly pressAtMs: number | null;
  /** Ms the third padlock's climax lasts (at most `CLIMAX_MAX_MS`). */
  readonly climaxMs?: number;
}

/** The strip's whole length with no press, ms. */
export function stripMs(): number {
  const p = STRIP_PHASES;
  return p.inMs + p.driveMs + p.arriveMs + p.outMs;
}

/** A press at `at` ms leaves what is left of a phase ending at `end` running `LIVE_SKIP_SPEED` times as fast. */
function sped(end: number, pressAt: number | null): number {
  if (pressAt === null) return end;
  const at = Math.max(pressAt, LIVE_PRESS_FROM_MS);
  return at >= end ? end : at + (end - at) / LIVE_SKIP_SPEED;
}

/** When the next place is live and playable (the dissolve begins and the first seats start), ms after the overlay opens. */
export function playableAtMs(c: LiveCase): number {
  return Math.max(sped(c.stampMs, c.pressAtMs), c.buildMs);
}

/** When the strip is gone, ms after the overlay opens. */
export function stripEndsAtMs(c: LiveCase): number {
  const live = playableAtMs(c);
  const end = live + stripMs();
  if (c.pressAtMs === null) return end;
  const at = Math.max(c.pressAtMs, LIVE_PRESS_FROM_MS);
  // A press before the place was live already speeds the whole scene up; one after it speeds the rest of the strip.
  return at <= live ? live + stripMs() / LIVE_SKIP_SPEED : sped(end, at);
}

/** The whole hand-over from the third padlock's climax start to the next place being playable, ms. */
export function liveHandoverMs(c: LiveCase): number {
  return Math.min(c.climaxMs ?? CLIMAX_MAX_MS, CLIMAX_MAX_MS) + playableAtMs(c);
}

/** The most the player waits, after the climax, with no press, to be playing the next place (by design). */
export const LIVE_PLAYABLE_BUDGET_MS = 3500;
