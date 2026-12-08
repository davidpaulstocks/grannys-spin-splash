/**
 * Tuning for the voices made by formant filtering: a saw or pulse source run
 * through three band-pass filters at the resonances of a vowel. Formant
 * frequencies are standard figures for an adult voice; the gains are how much
 * of each formant is let through, the first being the strongest.
 */

import type { EnvelopeShape } from './synthKit';

/** One resonance of the vocal tract. */
export interface Formant {
  readonly hz: number;
  readonly q: number;
  readonly gain: number;
}

export type Vowel = readonly [Formant, Formant, Formant];

const Q_FORMANT = 7;

export const VOWEL_OOH: Vowel = [
  { hz: 300, q: Q_FORMANT, gain: 1 },
  { hz: 870, q: Q_FORMANT, gain: 0.45 },
  { hz: 2240, q: Q_FORMANT, gain: 0.12 },
];
export const VOWEL_AAH: Vowel = [
  { hz: 730, q: Q_FORMANT, gain: 1 },
  { hz: 1090, q: Q_FORMANT, gain: 0.7 },
  { hz: 2440, q: Q_FORMANT, gain: 0.2 },
];
/** The "eh" that opens a hey, and the "ee" it closes on. */
export const VOWEL_EH: Vowel = [
  { hz: 550, q: Q_FORMANT, gain: 1 },
  { hz: 1770, q: Q_FORMANT, gain: 0.6 },
  { hz: 2490, q: Q_FORMANT, gain: 0.2 },
];
export const VOWEL_EE: Vowel = [
  { hz: 270, q: Q_FORMANT, gain: 1 },
  { hz: 2290, q: Q_FORMANT, gain: 0.5 },
  { hz: 3010, q: Q_FORMANT, gain: 0.2 },
];
export const VOWEL_OH: Vowel = [
  { hz: 450, q: Q_FORMANT, gain: 1 },
  { hz: 800, q: Q_FORMANT, gain: 0.6 },
  { hz: 2830, q: Q_FORMANT, gain: 0.1 },
];

/** The formants are narrow, so little of the source gets through: this makes up for it. */
export const FORMANT_MAKEUP = 3.2;

/** A sung "ooh" or "aah": a saw with a light vibrato. */
export const VOX = {
  level: 0.3,
  shape: { attack: 0.07, decay: 0.9, release: 0.2 } satisfies EnvelopeShape,
  vibratoHz: 5.3,
  vibratoCents: 14,
} as const;

/** The robot: a narrow pulse whose formants slide between two vowels, with a little ring modulation. */
export const ROBOT = {
  // Measured with __renderSynths: 0.3 peaked at 0.10, a third of the other leads.
  level: 1.0,
  shape: { attack: 0.02, decay: 0.55, release: 0.1 } satisfies EnvelopeShape,
  duty: 0.2,
  sweepSeconds: 0.22,
  ringHz: 83,
  /** How much of the sound goes through the ring modulator (the rest is dry). */
  ringMix: 0.35,
} as const;

/** A crew shout: three voices a little apart, pitch falling fast, a burst of breath. */
export const SHOUT = {
  // Measured with __renderSynths: 0.32 peaked at 0.20.
  level: 0.7,
  shape: { attack: 0.008, decay: 0.24, release: 0.05 } satisfies EnvelopeShape,
  baseHz: 170,
  detune: [0.965, 1, 1.045],
  pitchRise: 1.12,
  pitchFall: 0.78,
  fallSeconds: 0.2,
  breathLevel: 0.28,
  breathHz: 1700,
  breathQ: 0.9,
  breathSeconds: 0.09,
  /** The vowel slides to its second over the shout (a hey goes from eh to ee; a ho stays on oh). */
  sweepSeconds: 0.16,
} as const;
