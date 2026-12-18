/** The spinner's feel and state rules: constants for its spin, wobble, pulse and drowsy warning, and the speed to state mapping (pure). */

import { SPINNER_STATE_THRESHOLDS } from './spinner.data';
import { SpinnerState } from './spinner.types';

/** Degrees-per-second-per-speed-unit for the visible spin (prototype: `angle += speed * 0.065 * dt`). */
export const SPIN_ROTATION_FACTOR = 0.065;
/** Whirligig-only: chance an incoming hit is deflected instead of landing (prototype `Math.random()<0.38`). */
export const WHIRLIGIG_DEFLECT_CHANCE = 0.38;

/** Wobble near max speed (CLAUDE.md §5.6): "6% scale oscillation at 8Hz when speed > 75". */
export const WOBBLE_SPEED_THRESHOLD = 75;
export const WOBBLE_AMPLITUDE = 0.06;
export const WOBBLE_FREQUENCY_HZ = 8;

/**
 * The spinner's reaction to being hit and to its own musician's notes: a
 * quick swell and a flash of light that die away. Both ride one value so a
 * squirt and a note can never fight over the scale.
 */
export const PULSE_SCALE = 0.2;
export const PULSE_FLASH_ALPHA = 0.5;
/** Seconds for a pulse to fall to about a third — short enough to read as a beat, not a throb. */
export const PULSE_DECAY_SECONDS = 0.11;

/** Below this speed a spinner at full is on its way out, and nods. */
export const DROWSY_SPEED = 90;
export const DROWSY_ROCK_DEGREES = 7;
export const DROWSY_ROCK_HZ = 2.2;
/** The Heat Orange ring that pulses around it as well, so the danger shows at a glance. */
export const WARN_PULSE_HZ = 4;
export const WARN_ALPHA_MIN = 0.45;
export const WARN_SCALE_DEPTH = 0.06;

/** STOPPED < SLOW < MEDIUM < FULL — lets callers tell an upward transition from a downward (decay) one. */
export const STATE_ORDINAL: Readonly<Record<SpinnerState, number>> = {
  [SpinnerState.STOPPED]: 0,
  [SpinnerState.SLOW]: 1,
  [SpinnerState.MEDIUM]: 2,
  [SpinnerState.FULL]: 3,
};

export function resolveState(speed: number): SpinnerState {
  if (speed <= 0) return SpinnerState.STOPPED;
  if (speed < SPINNER_STATE_THRESHOLDS.medium) return SpinnerState.SLOW;
  if (speed < SPINNER_STATE_THRESHOLDS.full) return SpinnerState.MEDIUM;
  return SpinnerState.FULL;
}

/**
 * Result of a per-frame update — only non-null when the state actually
 * changed this frame. `leveledUp` is what GameScene checks before awarding
 * stars: the prototype only pays out on an *upward* transition (levelling
 * up), never on a hit that doesn't change state and never on decay
 * dropping a spinner back down a tier.
 */
export interface SpinnerUpdateResult {
  readonly state: SpinnerState;
  /** The state it was in before this change. */
  readonly previous: SpinnerState;
  readonly leveledUp: boolean;
}
