/** Numbers shared by every synthesised voice. */

/** The most synthesised voices that may sound at once; a new one over this is refused. */
export const MAX_SYNTH_VOICES = 40;

export const A4_MIDI = 69;
export const A4_HZ = 440;
export const SEMITONES_PER_OCTAVE = 12;
export const CENTS_PER_SEMITONE = 100;

/** The floor an exponential ramp falls to (it cannot reach zero). */
export const SILENCE = 0.0001;
/** Nodes keep running this long after a voice is silent, so a stop never clicks. */
export const TAIL_SECONDS = 0.03;

/** Length of the shared white-noise buffer, seconds (looped where a longer noise is needed). */
export const NOISE_SECONDS = 2;

/** The length a held voice sounds for when the score gives no `holdSeconds`. */
export const DEFAULT_HOLD_SECONDS = 0.9;

/** The pulse waves' harmonic count (more is brighter and costs more to build). */
export const PULSE_HARMONICS = 48;
