/**
 * Tuning for the organ-like and blown-by-wire voices: the steam calliope, the
 * accordion, the theremin and the whistle. Levels are peaks at gain 1.
 */

import type { EnvelopeShape } from './synthKit';

/** Fairground steam organ: a square, a little breath, a little out of tune. */
export const CALLIOPE = {
  level: 0.3,
  shape: { attack: 0.02, decay: 0.8, release: 0.12 } satisfies EnvelopeShape,
  /** Each note is out of tune by up to this many cents either way. */
  maxDetuneCents: 14,
  breathLevel: 0.07,
  breathHz: 2600,
  breathQ: 1.2,
  lowpassHz: 4200,
} as const;

/** Accordion: two pulse waves, a bellows swell on each note and a slow tremolo. */
export const ACCORDION = {
  level: 0.3,
  shape: { attack: 0.07, decay: 0.8, release: 0.14 } satisfies EnvelopeShape,
  duty: 0.3,
  detuneCents: 7,
  lowpassStartHz: 700,
  lowpassEndHz: 2300,
  swellSeconds: 0.14,
  tremoloHz: 5,
  /** The tremolo dips the level by this fraction at its deepest. */
  tremoloDepth: 0.14,
} as const;

/** Theremin: a sine with vibrato; a note slides from the last one's pitch. */
export const THEREMIN = {
  level: 0.34,
  shape: { attack: 0.06, decay: 0.9, release: 0.18 } satisfies EnvelopeShape,
  glideSeconds: 0.08,
  /** A last note older than this is not slid from. */
  glideMemorySeconds: 2,
  vibratoHz: 5.8,
  vibratoCents: 22,
} as const;

/** Whistle: a sine with a band of breath, vibrato arriving after a moment. */
export const WHISTLE = {
  level: 0.3,
  shape: { attack: 0.035, decay: 0.7, release: 0.12 } satisfies EnvelopeShape,
  breathLevel: 0.22,
  breathHz: 3400,
  breathQ: 4,
  vibratoHz: 5.2,
  vibratoCents: 18,
  vibratoDelaySeconds: 0.25,
  vibratoRiseSeconds: 0.25,
} as const;
