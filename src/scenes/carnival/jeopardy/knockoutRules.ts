/** The knock-out's flow (pure, unit-tested): the splat, the card with its countdown, the retry and the one rewarded revive. */

import { KO_RETRY_MS } from '../hold/hold.data';
import { holdOn } from '../hold/holdState';
import { KNOCK_OUT } from './jeopardy.data';

export type KoPhase = 'none' | 'splat' | 'card' | 'ad';

export interface KoState {
  phase: KoPhase;
  /** Ms in the current phase. */
  ms: number;
  /** The clapperboard was touched: the countdown is off for good. */
  touched: boolean;
}

export type KoOutcome = 'retry' | 'revive' | null;

export const koIdle = (): KoState => ({ phase: 'none', ms: 0, touched: false });

export function koStart(): KoState {
  return { phase: 'splat', ms: 0, touched: false };
}

/** How long the card waits before its retry presses itself, ms. */
export const autoRetryMs = (): number => (holdOn() ? KO_RETRY_MS : KNOCK_OUT.autoRetryMs);

/** Steps the flow; returns `'retry'` on the frame the countdown ends by itself. */
export function koTick(s: KoState, dtMs: number): KoOutcome {
  if (s.phase === 'none' || s.phase === 'ad') return null;
  s.ms += dtMs;
  if (s.phase === 'splat' && s.ms >= KNOCK_OUT.splatMs) {
    s.phase = 'card';
    s.ms = 0;
    return null;
  }
  if (s.phase === 'card' && !s.touched && s.ms >= autoRetryMs()) return 'retry';
  return null;
}

/** Share of the countdown still to run, 1 to 0 (1 while it is off). */
export function koCountdownLeft(s: KoState): number {
  return s.phase !== 'card' || s.touched ? 1 : Math.max(0, 1 - s.ms / autoRetryMs());
}

/** The retry pressed: only while the card is up (or the video was not shown and the card is back). */
export function koPressRetry(s: KoState): boolean {
  return s.phase === 'card';
}

/** Whether the rewarded revive may be offered: once a world, and after the session's first minute of play. */
export function adEligible(liveMs: number, usedThisWorld: boolean): boolean {
  return !usedThisWorld && liveMs >= KNOCK_OUT.adAfterRunMs;
}

/** The clapperboard pressed: starts the video (and stops the countdown). False when it is not on offer. */
export function koPressClapper(s: KoState, eligible: boolean): boolean {
  if (s.phase !== 'card' || !eligible) return false;
  s.phase = 'ad';
  s.touched = true;
  return true;
}

/** The video ended: a shown one revives; none shown puts the card back as it was, with nothing said. */
export function koAdResult(s: KoState, shown: boolean): KoOutcome {
  if (s.phase !== 'ad') return null;
  if (shown) {
    s.phase = 'none';
    return 'revive';
  }
  s.phase = 'card';
  return null;
}

/** A retry or revive was taken: the flow is over. */
export function koEnd(s: KoState): void {
  s.phase = 'none';
  s.ms = 0;
}
