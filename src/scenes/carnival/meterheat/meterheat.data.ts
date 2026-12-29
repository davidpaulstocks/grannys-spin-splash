/** Every number of the meter heat (docs/GARDEN_METERHEAT_2026-12-29.md): the power meter's liquid goes from tepid aqua to boiling red-gold, with bubbles, steam, a shake, a tick and a buzz as non-colour cues. */

/** The kill switch: false and the liquid is gold-to-orange again with no bubbles, steam, tick or buzz. `?meterheat=0` does the same in a test build. */
export const METERHEAT_ON = true;
export const METERHEAT_PARAM = 'meterheat';

export const HEAT = {
  keys: {
    bubble: 'mh_bubble',
    steam: 'mh_steam',
    puddle: 'dc_mark_heat',
    lock: 'dc_mark_heat_lock',
  },
  /** The colour at the bar's foot, at each of the first two row ticks, at the third (the top) and at a full pull. */
  cool: 0x4fc3f7,
  warm: 0xffe066,
  hot: 0xff8a3d,
  red: 0xff3b30,
  /** A full pull flickers between these two (boiling) this many times a second. */
  boilA: 0xff3b30,
  boilB: 0xffb02e,
  boilHz: 5,
  /** Per stage (tepid, warm, hot, boiling): bubbles born a second, how fast they rise (px/s) and how big they are (share of the baked size). */
  bubblesPerS: [1.5, 4, 8, 16],
  riseSpeed: [38, 66, 105, 160],
  bubbleSize: [0.7, 0.8, 0.95, 1.1],
  /** The most bubbles alive at once, and the baked bubble's half size, px. LOW_POWER draws `bubbleMaxLow`. */
  bubbleMax: 8,
  /** A slow device draws this few (a handful of images; the motion is a cue that is not colour). */
  bubbleMaxLow: 3,
  bubblePx: 9,
  /** The steam wisp: from this stage up, it rises this far (px) above the liquid and fades; opacity per stage from the hot one. */
  steamFromStage: 2,
  steamRisePx: 46,
  steamMs: 900,
  steamAlpha: [0.35, 0.7],
  /** A full pull shakes the bar this many px (a sine, so it never drifts) at this rate. */
  shakePx: 1.6,
  shakeHz: 28,
  /** The sound: a quiet tick for every this share of the bar filled, a chirp on each row line, a double chirp at full; the least gap between sounds (ms). */
  sound: true,
  tickEvery: 0.1,
  soundGain: 0.05,
  soundGapMs: 55,
  baseHz: 520,
  /** A buzz (ms) at each row line and at full, on a device that can (Android; iOS has none). */
  haptics: true,
  buzzRow: [10],
  buzzFull: [16, 36, 16],
  /** The landing mark's glow and the ghost use the same colour; the bar's handle is not hidden past the bar's top by more than this (px). */
  handleInsetPx: 6,
} as const;
