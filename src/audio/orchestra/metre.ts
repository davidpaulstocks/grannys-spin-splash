/**
 * Metre: how a score's bar is divided into steps (no Web Audio, unit-tested).
 *
 * A score plays on a grid of steps. The default is 4/4 with sixteen steps a
 * bar and four a beat. A score may name another grid: 12 steps a bar gives 3/4
 * (four a beat), 6/8 (six a beat, two beats a bar) or 12/8 (three a beat, four
 * beats a bar). `bpm` is always beats per minute, a beat being `stepsPerBeat`
 * steps, so the count-in, the light show and every beat-based clock keep
 * working in any metre.
 */

/** Sixteenth notes in a 4/4 bar: the grid every score has always used. */
export const DEFAULT_STEPS_PER_BAR = 16;
export const DEFAULT_STEPS_PER_BEAT = 4;
/** Swing is a feel of the sixteen-step grid only. */
export const SWING_STEPS_PER_BAR = 16;
const SECONDS_PER_MINUTE = 60;
/** Quick gestures (fanfare runs, wake-up calls, spray holds) are a quarter of a beat apart, whatever the metre. */
const GESTURES_PER_BEAT = 4;
/** Guards a ceiling against floating-point noise. */
const ROUNDING_SLACK = 1e-9;
/** A bar must split into two halves (the chord changes at the half bar). */
const HALVES = 2;

/** The grid a score plays on. */
export interface MetreSpec {
  readonly stepsPerBar?: number;
  readonly stepsPerBeat?: number;
}

/** A score's grid with every timing worked out for its tempo. */
export interface Metre {
  readonly stepsPerBar: number;
  readonly stepsPerBeat: number;
  readonly stepsPerHalfBar: number;
  readonly beatsPerBar: number;
  readonly stepSeconds: number;
  readonly beatSeconds: number;
  /** A quarter of a beat: the spacing of quick runs and flourishes, so a fanfare is as brisk in 6/8 as in 4/4. */
  readonly gestureSeconds: number;
  /** True when off-beat eighths may swing. */
  readonly swings: boolean;
}

/** Works out a score's metre; throws on a grid that cannot hold whole beats. */
export function metreOf(spec: MetreSpec, bpm: number): Metre {
  const stepsPerBar = spec.stepsPerBar ?? DEFAULT_STEPS_PER_BAR;
  const stepsPerBeat = spec.stepsPerBeat ?? DEFAULT_STEPS_PER_BEAT;
  if (
    !Number.isInteger(stepsPerBar) ||
    !Number.isInteger(stepsPerBeat) ||
    stepsPerBeat < 1 ||
    stepsPerBar % stepsPerBeat !== 0 ||
    stepsPerBar % HALVES !== 0
  ) {
    throw new Error(`A bar of ${stepsPerBar} steps cannot hold beats of ${stepsPerBeat} steps`);
  }
  const beatSeconds = SECONDS_PER_MINUTE / bpm;
  return {
    stepsPerBar,
    stepsPerBeat,
    stepsPerHalfBar: stepsPerBar / HALVES,
    beatsPerBar: stepsPerBar / stepsPerBeat,
    stepSeconds: beatSeconds / stepsPerBeat,
    beatSeconds,
    gestureSeconds: beatSeconds / GESTURES_PER_BEAT,
    swings: stepsPerBar === SWING_STEPS_PER_BAR,
  };
}

/** How many whole steps a span of `gestures` quick notes covers (rounded up), for pacing that is counted in steps. */
export function gestureSteps(metre: Metre, gestures: number): number {
  return Math.ceil((gestures * metre.gestureSeconds) / metre.stepSeconds - ROUNDING_SLACK);
}
