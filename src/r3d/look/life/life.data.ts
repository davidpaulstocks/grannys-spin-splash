/** The Garden's living ambience and hit juice: the switches and every number. Lengths are logical px as seen on the play plane unless said. */

import { IMPACT_MAX_LIVE } from '../../../entities/waterParticle/impactPool';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';

/** The kill switch: false and the Garden is as it was. `?life=0` does the same in a test-link build. */
export const LIFE_ON = true;
export const LIFE_PARAM = 'life';

export function lifeOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = LIFE_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(LIFE_PARAM) === '0');
}

/** Ink, as the game paints its outlines. */
export const INK = '#1F2138';

/** The most little bits alive at once (all kinds): never more than the 2D impact pool holds; a slow phone gets two fifths. */
export const BITS = {
  max: IMPACT_MAX_LIVE,
  maxLow: Math.round(IMPACT_MAX_LIVE * 0.4),
  ambient: 24,
  ambientLow: 10,
} as const;

/** Ambient creatures: how many, how big (seen px), how far back (share of the eye's distance, negative is behind the play plane). */
export const AMBIENT = {
  butterflies: {
    n: 4,
    nLow: 2,
    size: 24,
    z: [-0.34, -0.62],
    alpha: 0.88,
    periodS: [15, 24],
    flapHz: [5.5, 7.5],
  },
  ladybird: { size: 19, z: -0.26, speed: 7, rangeNx: [0.52, 0.9], pauseS: [2.5, 6] },
  birds: {
    n: 2,
    size: 30,
    hopS: [1.8, 4.2],
    hop: 5,
    fleeNear: 330,
    fleeS: 1.5,
    awayS: [4.5, 7.5],
    returnS: 1.3,
  },
  bee: { size: 16, orbit: 24, z: -0.22, flower: 3, wingHz: 26 },
  sprinkler: {
    nx: 0.66,
    z: -0.78,
    jets: 12,
    jetsLow: 6,
    speed: 150,
    rise: 0.8,
    turnS: 9,
    rainbow: 118,
  },
  seeds: { n: 6, nLow: 3, size: 12, z: [-0.2, -0.55], driftPx: 18 },
} as const;

/** What a bomb's splash adds to the lawn and the air (chain is how many hits in a row). */
export const SPLASH = {
  dropsMin: 12,
  dropsMax: 20,
  dropsLow: 6,
  petals: 3,
  petalsBig: 9,
  petalsLow: 2,
  grass: 5,
  grassLow: 2,
  glintShare: 0.35,
  /** From this chain on, the splash is bigger. */
  bigChain: 5,
  bigScale: 1.55,
  ring: { px: 140, lifeS: 0.8, alpha: 0.75, pool: 4, poolLow: 2 },
  gravity: 1100,
  /** A hit this high above the lawn (share of the view's height) leaves no ring of its own. */
  ringReach: 0.26,
  glintS: [0.7, 1.3],
} as const;

/** A freed bandleader: petals and gold sparkles burst and a warm light blooms behind the leap. */
export const FREED = {
  petals: 26,
  petalsLow: 10,
  sparkles: 24,
  sparklesLow: 8,
  bloomPx: 560,
  bloomS: 2.4,
  glideS: 0.9,
  bloomAlpha: 0.7,
} as const;

export const PALETTE = {
  petals: [0xff9fc4, 0xfff3c2, 0xffc0d8, 0xffffff],
  grass: [0x7bbf62, 0x5fa24f, 0x93cf6f],
  water: 0xa6e3ff,
  glint: 0xfffbe0,
  gold: 0xffd45a,
  seed: 0xfffff0,
  bloom: 0xffe2a0,
  /** What distance mixes into everything behind the play plane. */
  haze: 0xdbeedb,
} as const;
