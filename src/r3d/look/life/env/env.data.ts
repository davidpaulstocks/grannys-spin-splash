/** The places' own scenery life (docs/V5_ENV_2026-12-30.md): a big landmark far back, weather that falls, rises or blows, and things that drift across. Every number is here. Lengths are px as seen on the play plane unless said. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../../systems/testSave';

/** The kill switch: false and the places are as they were. `?v5env=0` does the same in a test-link build. */
export const ENV_ON = true;
export const ENV_PARAM = 'v5env';

export function envOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = ENV_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(ENV_PARAM) === '0');
}

/** The landmark: how far back it stands (a share of the eye's distance; the sky is at -2.2), how much of the view's width it takes, and how far its foot sinks under the horizon. */
export const LANDMARK = {
  z: -1.85,
  alpha: 0.9,
  order: -2,
  tallScale: 1.3,
  sink: 0.05,
  /** The side it stands on is kept off the play plane's middle: never nearer than this share of the half width. */
  minNx: 0.4,
  maxNx: 0.92,
  spinOrder: -1,
  /** Painted once at this size (px), aspect 5 wide to 4 tall. */
  px: { w: 400, h: 320, spin: 192 },
} as const;

/** What a falling, rising or blowing bit does. `rate` is bits a second (a slow phone gets `LOW_SHARE` of it), `z` the depth range (behind the play plane is negative). */
export interface WeatherRow {
  readonly kind: 'fall' | 'rise' | 'blow';
  readonly rate: number;
  readonly rgb: readonly number[];
  readonly size: readonly [number, number];
  readonly speed: readonly [number, number];
  readonly sway: number;
  readonly shape: 0 | 1 | 2;
  readonly z: readonly [number, number];
  readonly wind: number;
  /** A rising bit's life, a blowing one's life (a falling one lives until it lands). */
  readonly lifeS: number;
  readonly alpha: number;
}

const D = { sway: 0, wind: 0, lifeS: 4, alpha: 1 } as const;
const Z = [-0.85, -0.2] as const;
const LEAVES: WeatherRow = { ...D, kind: 'fall', rate: 1.1, rgb: [0x7bbf62, 0xd9a441, 0xe08a3c, 0x93cf6f], size: [10, 15], speed: [55, 90], sway: 30, shape: 2, z: Z, wind: 14, alpha: 0.95 };
const SNOW: WeatherRow = { ...D, kind: 'fall', rate: 5, rgb: [0xffffff, 0xeaf6ff], size: [4, 8], speed: [45, 85], sway: 22, shape: 0, z: Z, wind: -10, alpha: 0.9 };
const CONFETTI: WeatherRow = { ...D, kind: 'fall', rate: 3, rgb: [0xff6ba8, 0xffc93c, 0x4db3e5, 0x7fd9a8, 0xff8a3d], size: [8, 12], speed: [60, 100], sway: 40, shape: 2, z: Z, wind: 0 };
const BUBBLES: WeatherRow = { ...D, kind: 'rise', rate: 2, rgb: [0xcfeeff, 0xe6f7ff], size: [7, 14], speed: [40, 75], sway: 18, shape: 0, z: Z, lifeS: 6, alpha: 0.75 };
const DUST: WeatherRow = { ...D, kind: 'blow', rate: 3, rgb: [0xe3c99a, 0xf1dcb5], size: [4, 9], speed: [90, 170], sway: 10, shape: 0, z: Z, lifeS: 9, alpha: 0.5 };
const EMBERS: WeatherRow = { ...D, kind: 'rise', rate: 2.2, rgb: [0xff8a3d, 0xffc93c], size: [4, 8], speed: [50, 100], sway: 14, shape: 1, z: Z, lifeS: 3, alpha: 1 };
const SPARKLE: WeatherRow = { ...D, kind: 'fall', rate: 2.4, rgb: [0xfff3a0, 0xffffff, 0xff9fc4, 0x9fe0ff], size: [7, 12], speed: [18, 34], sway: 6, shape: 1, z: Z, alpha: 0.9 };
const FIREFLY: WeatherRow = { ...D, kind: 'rise', rate: 1.2, rgb: [0xfff3a0, 0xd6ff8a], size: [6, 10], speed: [10, 24], sway: 26, shape: 1, z: Z, lifeS: 6, alpha: 0.95 };
const RAIN: WeatherRow = { ...D, kind: 'fall', rate: 11, rgb: [0xb7cde0, 0xd4e4f2], size: [3, 5], speed: [380, 520], shape: 0, z: Z, wind: -60, alpha: 0.7 };
const SMOKE: WeatherRow = { ...D, kind: 'rise', rate: 1.4, rgb: [0xd9dde6, 0xc3c8d4], size: [14, 22], speed: [28, 48], sway: 10, shape: 0, z: [-0.7, -0.3], lifeS: 5, alpha: 0.6 };
const PAPER: WeatherRow = { ...D, kind: 'fall', rate: 1.2, rgb: [0xffffff, 0xf3efe0], size: [10, 14], speed: [35, 60], sway: 34, shape: 2, z: Z, wind: 8 };
const STARS: WeatherRow = { ...D, kind: 'blow', rate: 1.6, rgb: [0xffffff, 0xcfe0ff, 0xfff0c0], size: [5, 9], speed: [14, 26], shape: 1, z: Z, lifeS: 8, alpha: 0.9 };

/** Weather by place. The Garden's air already floats specks and petals; this adds what falls. A place with no row has none. */
export const WEATHER: Readonly<Record<string, WeatherRow>> = {
  garden: LEAVES, kitchen: BUBBLES, workshop: EMBERS, toyshop: CONFETTI, funfair: CONFETTI,
  disco: SPARKLE, ship: { ...BUBBLES, rate: 1.2 }, jungle: FIREFLY, castle: { ...PAPER, rgb: [0xff9fc4, 0xffd9e6, 0xffffff] },
  beach: { ...DUST, rgb: [0xfff3c2, 0xffffff], rate: 1.6 }, saloon: DUST, haunted: RAIN, sea: BUBBLES,
  dino: { ...EMBERS, rgb: [0xff8a3d, 0xe0553c], rate: 3 }, space: STARS, stadium: CONFETTI, antarctica: SNOW,
  desert: { ...DUST, rate: 4 }, speedboat: { ...BUBBLES, kind: 'rise', rgb: [0xffffff], rate: 3 }, office: PAPER,
  cricket: { ...LEAVES, rate: 0.6 }, bowling: SPARKLE, car: DUST, train: SMOKE, mountains: { ...SNOW, rate: 3 },
};

/** Share of every rate and of the bits' pool a slow phone keeps. */
export const LOW_SHARE = 0.4;

/** The pool of the place's own bits (one more draw call): a slow phone gets `LOW_SHARE` of it. */
export const ENV_BITS = 56;

/** Things that drift across behind the play plane: balloons rise and sway, birds cross in a flap. `y` is a share of the half height above the middle. */
export interface DriftRow {
  readonly kind: 'balloon' | 'bird';
  readonly n: number;
  readonly colours: readonly string[];
  readonly size: number;
  readonly z: readonly [number, number];
  readonly y: readonly [number, number];
  readonly crossS: readonly [number, number];
  readonly gapS: readonly [number, number];
}

const BALLOONS: DriftRow = { kind: 'balloon', n: 3, colours: ['#ff6ba8', '#ffc93c', '#4db3e5', '#7fd9a8'], size: 34, z: [-0.7, -0.35], y: [0.1, 0.7], crossS: [26, 40], gapS: [1, 6] };
const GULLS: DriftRow = { kind: 'bird', n: 2, colours: ['#f5f2e8'], size: 30, z: [-0.8, -0.45], y: [0.45, 0.85], crossS: [14, 22], gapS: [3, 9] };

export const DRIFT: Readonly<Record<string, DriftRow>> = {
  funfair: BALLOONS, toyshop: { ...BALLOONS, n: 2 }, castle: { ...BALLOONS, n: 2, colours: ['#ff6ba8', '#fff3c2'] },
  beach: GULLS, ship: GULLS, speedboat: GULLS, sea: { ...GULLS, colours: ['#cfeeff'], y: [0.2, 0.6] },
  garden: { ...GULLS, n: 1, colours: ['#3a3f5a'], size: 22, y: [0.55, 0.9], gapS: [8, 16] },
  haunted: { ...GULLS, colours: ['#2a2540'], size: 26, n: 3, y: [0.35, 0.85] },
  desert: { ...GULLS, colours: ['#4a3a30'], size: 34, n: 1, y: [0.6, 0.9] },
  mountains: { ...GULLS, colours: ['#3a3f5a'], size: 36, n: 1, y: [0.5, 0.9] },
  jungle: { ...GULLS, colours: ['#e0553c', '#4db3e5'], size: 26, n: 2, y: [0.4, 0.85] },
};
