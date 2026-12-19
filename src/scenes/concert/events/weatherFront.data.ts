/** Numbers for how each weather front looks and what it does to the band. */

import { COLOUR } from '../../../utils/colour';
import type { WeatherKind } from './weather.data';

/** What a front does to the band while it lasts: multipliers on the usual (1 is no change). */
export interface WeatherScales {
  /** Water fills an instrument this many times as much. */
  readonly fill: number;
  /** Instruments wind down this many times as fast. */
  readonly wind: number;
  /** Coins pay this many times as much. */
  readonly coin: number;
}

/** The scales of each front: rain fills 1.5x, a heatwave winds down 1.4x, a golden hour pays 2x. */
export const FRONT_SCALES: Readonly<Record<WeatherKind, WeatherScales>> = {
  rain: { fill: 1.5, wind: 1, coin: 1 },
  rainbow: { fill: 1, wind: 1, coin: 1 },
  heatwave: { fill: 1, wind: 1.4, coin: 1 },
  goldenHour: { fill: 1, wind: 1, coin: 2 },
};

/** A front fades in over this long, and out over the other, in ms. */
export const FRONT_FADE_IN_MS = 800;
export const FRONT_FADE_OUT_MS = 1200;

/** The most rain streaks on screen, and on a slow phone. */
export const RAIN_STREAKS = 60;
export const RAIN_STREAKS_LOW = 24;
/** Rain falls at this many px a second, give or take `RAIN_SPEED_SPREAD` of it, and leans by `RAIN_LEAN` px across per px down. */
export const RAIN_SPEED = 900;
export const RAIN_SPEED_SPREAD = 0.3;
export const RAIN_LEAN = 0.12;
/** How much of the backdrop's colour a shower opens (share of the screen's half-diagonal). */
export const RAIN_BLOOM_OPEN = 0.9;

/** What a front shouts on the wall, its colour and how long the words stay (ms). */
export const FRONT_BANNER: Readonly<Record<WeatherKind, { text: string; colour: string }>> = {
  rain: { text: 'RAIN!', colour: '#4DB3E5' },
  rainbow: { text: 'RAINBOW!', colour: '#FF6BA8' },
  heatwave: { text: 'HEATWAVE!', colour: '#FF8A3D' },
  goldenHour: { text: 'GOLDEN HOUR!', colour: '#FFC93C' },
};
export const BANNER_MS = 600;
/** Where on the screen the words sit, as a share of its height. */
/** A banner fades out over this long after its hold, ms (hold plus fade stays within about a second). */
export const BANNER_FADE_MS = 300;
export const BANNER_Y_SHARE = 0.16;

/** The tint of the sky wash across the top (rain) or the whole view (golden hour), and its strongest alpha. */
export const SKY_TINT = 0x5b6b8c;
export const SKY_ALPHA = 0.55;
export const SKY_HEIGHT_SHARE = 0.4;
export const GOLD_TINT = COLOUR.sunnyGold;
export const GOLD_ALPHA = 0.28;
export const HEAT_ALPHA = 0.85;

/** The rainbow's arc: its bands (outermost first) and where it stands as shares of the view. */
export const RAINBOW_BANDS: readonly number[] = [
  COLOUR.grannyPink,
  COLOUR.heatOrange,
  COLOUR.sunnyGold,
  COLOUR.mintGreen,
  COLOUR.waterBlue,
];
export const RAINBOW_ALPHA = 0.75;
export const RAINBOW_WIDTH_SHARE = 0.9;
export const RAINBOW_CENTRE_Y_SHARE = 0.55;

/** Draw depths: the sky wash is just over the bloom and under the wall; rain and the rest sit over the stage. */
export const DEPTH_SKY = -98;
export const DEPTH_FRONT = 190;
