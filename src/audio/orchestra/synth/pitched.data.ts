/**
 * Tuning for the pitched synth voices that are not organs or voices: basses,
 * leads, the pluck, the pad and the FM keys and bells. Levels are the voice's
 * peak at gain 1 (aimed near 0.4, about where a recorded instrument sits);
 * times are seconds, cutoffs hertz, detunes cents.
 */

import type { EnvelopeShape } from './synthKit';

/** Saw bass: a low-passed saw whose filter snaps shut, punchy. */
export const BASS_SAW = {
  level: 0.5,
  shape: { attack: 0.004, decay: 0.38, release: 0.12 } satisfies EnvelopeShape,
  cutoffStartHz: 1500,
  cutoffEndHz: 170,
  cutoffSeconds: 0.2,
  q: 5,
} as const;

/** Sub bass: a sine with a click on the front. */
export const BASS_SUB = {
  level: 0.62,
  shape: { attack: 0.006, decay: 0.65, release: 0.15 } satisfies EnvelopeShape,
  clickHzFactor: 6,
  clickLevel: 0.4,
  clickSeconds: 0.014,
} as const;

/** Pulse lead with a light vibrato. */
export const LEAD_SQUARE = {
  level: 0.26,
  duty: 0.35,
  shape: { attack: 0.012, decay: 0.55, release: 0.1 } satisfies EnvelopeShape,
  lowpassHz: 5200,
  vibratoHz: 5.5,
  vibratoCents: 9,
} as const;

/** Two detuned saws through a falling filter. */
export const LEAD_SAW = {
  level: 0.27,
  detuneCents: 9,
  shape: { attack: 0.01, decay: 0.6, release: 0.12 } satisfies EnvelopeShape,
  cutoffStartHz: 5200,
  cutoffEndHz: 1700,
  cutoffSeconds: 0.28,
  q: 2,
} as const;

/** A short filtered saw. */
export const PLUCK = {
  level: 0.5,
  shape: { attack: 0.002, decay: 0.3, release: 0.08 } satisfies EnvelopeShape,
  cutoffStartHz: 4200,
  cutoffEndHz: 450,
  cutoffSeconds: 0.22,
  q: 2,
} as const;

/** Three detuned saws, slow in and slow out. */
export const PAD = {
  level: 0.2,
  detuneCents: [-14, 0, 14],
  shape: { attack: 0.35, decay: 1.6, release: 0.7 } satisfies EnvelopeShape,
  lowpassHz: 1400,
} as const;

/** Two-operator FM electric piano: a sine carrier and a sine modulator at the same pitch. */
export const KEYS_FM = {
  level: 0.42,
  shape: { attack: 0.003, decay: 1.1, release: 0.25 } satisfies EnvelopeShape,
  ratio: 1,
  /** Modulation index at the strike, falling to `indexEnd` over the note. */
  indexStart: 2.4,
  indexEnd: 0.3,
  indexSeconds: 0.5,
} as const;

/** FM bell: an inharmonic modulator, a long ring. */
export const BELL_FM = {
  level: 0.38,
  shape: { attack: 0.002, decay: 3.2, release: 0.5 } satisfies EnvelopeShape,
  ratio: 3.51,
  indexStart: 3.6,
  indexEnd: 0.2,
  indexSeconds: 1.6,
} as const;

/** Music box: a short bright tine. */
export const MUSICBOX = {
  level: 0.4,
  shape: { attack: 0.002, decay: 0.7, release: 0.15 } satisfies EnvelopeShape,
  ratio: 5.07,
  indexStart: 2.2,
  indexEnd: 0.1,
  indexSeconds: 0.25,
} as const;
