/**
 * Tuning for the second set's held voices: harmonica, string machine, synth
 * brass, drawbar organ and the glass pad. Levels are peaks at gain 1.
 */

import type { EnvelopeShape } from './synthKit';

/** Harmonica: two reedy pulses a few cents apart through a mid band-pass, bending up into each note. */
export const HARMONICA = {
  level: 0.5,
  shape: { attack: 0.09, decay: 0.8, release: 0.12 } satisfies EnvelopeShape,
  duty: 0.4,
  detuneCents: 4,
  bandpassHz: 1200,
  bandpassQ: 0.9,
  bendCents: -20,
  bendSeconds: 0.06,
} as const;

/** String machine: three detuned saws, a chorus of two modulated delays, a low-pass. */
export const STRINGS = {
  level: 0.32,
  shape: { attack: 0.12, decay: 1.4, release: 0.35 } satisfies EnvelopeShape,
  detuneCents: [-13, 0, 13],
  /** The two chorus voices: base delay and the sweep's rate and depth. */
  chorus: [
    { delaySeconds: 0.018, rateHz: 0.55, depthSeconds: 0.004 },
    { delaySeconds: 0.026, rateHz: 0.8, depthSeconds: 0.005 },
  ],
  maxDelaySeconds: 0.05,
  dryLevel: 0.6,
  wetLevel: 0.5,
  lowpassHz: 3400,
} as const;

/** Synth brass: two saws, the filter opening fast and falling back. */
export const BRASS = {
  level: 0.24,
  shape: { attack: 0.03, decay: 0.7, release: 0.12 } satisfies EnvelopeShape,
  detuneCents: 5,
  cutoffStartHz: 450,
  cutoffPeakHz: 4200,
  cutoffEndHz: 1500,
  openSeconds: 0.07,
  fallSeconds: 0.32,
  q: 1.4,
} as const;

/** Drawbar organ: four sines (1x to 4x) and a click on the front. */
export const ORGAN = {
  level: 0.57,
  shape: { attack: 0.008, decay: 0.6, release: 0.07 } satisfies EnvelopeShape,
  drawbars: [1, 0.6, 0.38, 0.25],
  clickLevel: 0.35,
  clickHz: 2600,
  clickQ: 1.2,
  clickSeconds: 0.01,
} as const;

/** Glass pad: sines at 1x, 2.76x and 5.4x, the upper two shimmering. */
export const GLASS = {
  level: 0.38,
  shape: { attack: 0.25, decay: 2.2, release: 1.1 } satisfies EnvelopeShape,
  partials: [
    { ratio: 1, level: 1, shimmerHz: 0, shimmerDepth: 0 },
    { ratio: 2.76, level: 0.42, shimmerHz: 3.1, shimmerDepth: 0.35 },
    { ratio: 5.4, level: 0.18, shimmerHz: 4.3, shimmerDepth: 0.5 },
  ],
} as const;
