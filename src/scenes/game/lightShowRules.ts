/**
 * The numbers behind the light show (no Phaser, unit-tested): how much of the band is playing,
 * when a beat has landed, and how hard everything kicks on it. The show is what makes the music
 * visible, so the game reads with the sound off: it follows the band, never a script.
 */

import { SpinnerState } from '../../entities/spinner/spinner.types';

/** How much each state adds to the band's energy: a quiet instrument nothing, one at full speed everything. */
const ENERGY_BY_STATE: Readonly<Record<SpinnerState, number>> = {
  [SpinnerState.STOPPED]: 0,
  [SpinnerState.SLOW]: 0.35,
  [SpinnerState.MEDIUM]: 0.65,
  [SpinnerState.FULL]: 1,
};
/** A beat phase that falls by more than this has wrapped round to the next beat. */
const BEAT_WRAP_DROP = 0.5;
/** A beat's kick is gone this long after it lands, ms. */
export const KICK_MS = 280;
const MS_PER_MINUTE = 60_000;
/** Below this energy the edges of the screen stay dark: one or two instruments are not a show. */
const GLOW_FROM_ENERGY = 0.25;
/** The edge glow at its brightest, between beats and on one, and in Splash Frenzy. */
const GLOW_MAX_ALPHA = 0.2;
const GLOW_FRENZY_ALPHA = 0.3;
const GLOW_REST_SHARE = 0.3;

/** The band's energy, 0 (silent) to 1 (everyone at full speed). */
export function bandEnergy(states: readonly SpinnerState[]): number {
  if (states.length === 0) return 0;
  return states.reduce((sum, state) => sum + ENERGY_BY_STATE[state], 0) / states.length;
}

/** True when the beat phase (0 to 1, rising) has dropped back: a new beat has landed. */
export function beatLanded(previousPhase: number, phase: number): boolean {
  return previousPhase - phase > BEAT_WRAP_DROP;
}

/** Where in the beat the music is (0 to 1) by the clock alone, for when no sound is running to ask. */
export function clockBeatPhase(elapsedMs: number, bpm: number): number {
  const beats = (Math.max(0, elapsedMs) * bpm) / MS_PER_MINUTE;
  return beats - Math.floor(beats);
}

/** How hard a beat kicks `sinceMs` after it landed: 1 at once, easing to 0 by `KICK_MS`. */
export function beatKick(sinceMs: number): number {
  if (sinceMs < 0 || sinceMs >= KICK_MS) return 0;
  const left = 1 - sinceMs / KICK_MS;
  return left * left;
}

/** How bright the glow at the screen's edges is: nothing for a thin band, more with every instrument, most on the beat. */
export function edgeGlow(energy: number, kick: number, frenzy: boolean): number {
  if (!frenzy && energy < GLOW_FROM_ENERGY) return 0;
  const peak = frenzy ? GLOW_FRENZY_ALPHA : GLOW_MAX_ALPHA * energy * energy;
  return peak * (GLOW_REST_SHARE + (1 - GLOW_REST_SHARE) * kick);
}

/** The share of the band at full speed from which the instruments still missing are pointed out. */
const HINT_FROM_SHARE = 0.5;

/** True when the instruments still missing should be pointed out: half the band at full, not all of it. */
export function hintsMissing(full: number, total: number): boolean {
  return total > 1 && full < total && full >= total * HINT_FROM_SHARE;
}
