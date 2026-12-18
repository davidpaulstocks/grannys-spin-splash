/** Who plays each guest star's solo, and how loud (the solo is Granny's theme on these instruments). */

import type { InstrumentId } from './score.types';

/** One voice of a solo: an instrument, the lowest note it plays and its level. */
export interface SoloVoice {
  readonly instrument: InstrumentId;
  /** The solo's degrees are counted up from the first note of the key at or above this MIDI pitch. */
  readonly floor: number;
  readonly gain: number;
  /** Plays only the first note of each bar (a colour, not a second tune). */
  readonly barsOnly?: boolean;
}

/** The voices of each guest's solo, by guest id (scenes/concert/guests/guest.data.ts). */
export const GUEST_VOICES: Readonly<Record<string, readonly SoloVoice[]>> = {
  yeti: [{ instrument: 'horn_sus', floor: 48, gain: 0.5 }],
  elephant: [{ instrument: 'trumpet_stac', floor: 60, gain: 0.5 }],
  sloth: [
    { instrument: 'syn_keys_fm', floor: 60, gain: 0.45 },
    { instrument: 'syn_zap', floor: 72, gain: 0.25, barsOnly: true },
  ],
  whale: [{ instrument: 'syn_organ', floor: 55, gain: 0.45 }],
  hippo: [{ instrument: 'violin_sus', floor: 64, gain: 0.5 }],
  giraffe: [{ instrument: 'trombone_stac', floor: 48, gain: 0.5 }],
  capybara: [{ instrument: 'syn_pluck', floor: 60, gain: 0.5 }],
  snail: [{ instrument: 'timpani', floor: 48, gain: 0.5 }],
  kangaroo: [{ instrument: 'syn_cowbell', floor: 72, gain: 0.4 }],
  moose: [{ instrument: 'horn_sus', floor: 48, gain: 0.5 }],
  walrus: [{ instrument: 'tuba_stac', floor: 36, gain: 0.55 }],
  alien: [{ instrument: 'syn_theremin', floor: 67, gain: 0.4 }],
};

/** The band's level under a solo (about 3 dB down), and how fast it moves, ms. */
export const SOLO_BAND_LEVEL = 0.71;
export const SOLO_BAND_FADE_MS = 400;
/** A held note rings for this share of its length. */
export const SOLO_LEGATO = 0.9;
