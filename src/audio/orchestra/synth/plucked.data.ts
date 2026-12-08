/**
 * Tuning for the second set's struck and plucked voices: steel pan, kalimba,
 * banjo and the FM bass. Levels are peaks at gain 1; times are seconds,
 * frequencies hertz, detunes cents.
 */

import type { EnvelopeShape } from './synthKit';

/** Steel pan: an FM tone with a bright, slightly sharp octave and twelfth, blooming up into pitch. */
export const STEELPAN = {
  level: 0.3,
  shape: { attack: 0.003, decay: 0.9, release: 0.1 } satisfies EnvelopeShape,
  fmRatio: 1,
  fmIndex: { start: 1.6, end: 0.2, seconds: 0.35 },
  /** The second partial, near the octave, a little out of tune. */
  octaveRatio: 2.01,
  octaveLevel: 0.5,
  /** The third partial, near the twelfth. */
  twelfthRatio: 3.02,
  twelfthLevel: 0.25,
  /** The start of each note is this many cents flat, settling over `bloomSeconds`. */
  bloomCents: -35,
  bloomSeconds: 0.04,
} as const;

/** Kalimba: a sine with a short FM click and an inharmonic overtone that dies quickly. */
export const KALIMBA = {
  level: 0.45,
  shape: { attack: 0.002, decay: 0.6, release: 0.1 } satisfies EnvelopeShape,
  clickRatio: 7,
  clickIndex: { start: 1.4, end: 0.01, seconds: 0.025 },
  overtoneRatio: 5.4,
  overtoneLevel: 0.22,
  overtoneSeconds: 0.14,
} as const;

/** Banjo: a narrow pulse through a resonant band-pass, with a pick of noise. */
export const BANJO = {
  level: 0.85,
  shape: { attack: 0.001, decay: 0.35, release: 0.06 } satisfies EnvelopeShape,
  duty: 0.18,
  bandpassHz: 1800,
  bandpassQ: 3.2,
  /** A duller copy of the pulse so low notes keep their pitch. */
  bodyLevel: 0.35,
  bodyLowpassHz: 1100,
  pickLevel: 0.5,
  pickHz: 4200,
  pickQ: 0.8,
  pickSeconds: 0.012,
} as const;

/** The 80s slap bass: FM with a hard strike that relaxes fast, and a slap on the front. */
export const BASS_FM = {
  level: 0.55,
  shape: { attack: 0.002, decay: 0.4, release: 0.08 } satisfies EnvelopeShape,
  fmRatio: 1,
  fmIndex: { start: 3.4, end: 0.35, seconds: 0.14 },
  slapHzFactor: 5,
  slapLevel: 0.3,
  slapSeconds: 0.012,
} as const;
