/**
 * Numbers for a musician's entrance (`entrance.ts`): the band dips so the
 * newcomer is heard, the newcomer plays its call louder and sits higher in
 * the mix for two bars. All of it scales with how much of the band is
 * already playing, so a trio is barely touched and a full band is cut through.
 */

/** The rest of the band's level during an entrance, at full busyness (0.5 is half). */
export const ENTRANCE_DUCK = 0.5;
export const ENTRANCE_DUCK_ATTACK_SECONDS = 0.03;
/** The dip is held this many beats, then returns over `ENTRANCE_RELEASE_BEATS`. */
export const ENTRANCE_HOLD_BEATS = 1;
export const ENTRANCE_RELEASE_BEATS = 0.5;

/** The wake-up call's gain at full busyness, as a multiple of today's. */
export const ENTRANCE_CALL_GAIN = 1.8;
/** Calls up to this gain are untouched; above it they are squeezed toward `ENTRANCE_CALL_CEILING`. */
export const ENTRANCE_CALL_KNEE = 0.9;
export const ENTRANCE_CALL_CEILING = 1.5;
/** The flourish at full speed, relative to the call. */
export const ENTRANCE_FLOURISH_GAIN = 0.85;

/** The newcomer's own channels are lifted by this multiple (about +4 dB), easing back over two bars. */
export const ENTRANCE_LIFT = 1.585;
export const ENTRANCE_LIFT_BARS = 2;

/** No entrance duck while less than this share of the band is playing, full depth from `BUSY_FULL_SHARE`. */
export const BUSY_FROM_SHARE = 0.25;
export const BUSY_FULL_SHARE = 0.75;

/** Entrances arriving while one sounds wait for the next beat; at most this many wait, the rest play without a duck. */
export const ENTRANCE_MAX_QUEUED = 3;

/** A spray note on a musician already playing is lifted by up to this multiple (about +5 dB) at a full band. */
export const SPRAY_BUSY_LIFT = 1.78;
/** From this busyness a spray note moves an octave up, if the instrument can reach it. */
export const SPRAY_OCTAVE_FROM_BUSY = 0.5;
export const SPRAY_OCTAVE_SEMITONES = 12;
/** The highest MIDI pitch a lifted spray note may reach (E6). */
export const SPRAY_TOP_MIDI = 88;
/** At full busyness the spotlight dips the rest of the band to this (it is 0.5 for a small band). */
export const SPOTLIGHT_DUCK_BUSY = 0.3;

/** The flourish's run and swell, as stacked chord-tone indices and gestures. */
export const FLOURISH_RUN_TONES = [0, 1, 2, 3, 4] as const;
export const FLOURISH_RUN_STEP_GESTURES = 0.5;
export const FLOURISH_SWELL = [
  { tone: 2, atGesture: 0, holdGestures: 2 },
  { tone: 4, atGesture: 1.5, holdGestures: 4 },
] as const;
