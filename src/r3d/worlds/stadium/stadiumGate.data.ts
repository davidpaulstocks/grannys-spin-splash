/** What the game knows of the Stadium's stage before it is played: the kill switch and the evening's air. The rest comes with the place (`stadiumSet.ts`). */

import type { AirSpec } from '../airSpec';

/** The kill switch: false and the Stadium keeps its painted backdrop. `?stadiumstage=0` does the same in a test-link build. */
export const STADIUM_STAGE_ON = true;
export const STADIUM_PARAM = 'stadiumstage';

/** The evening's air: the low sun on the left, the lamps' white beams, a thin haze on the grass, ticker tape. */
export const STADIUM_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.86, 0.6],
    glow: { x: -0.3, y: 0.46, size: 0.8, alpha: 0.42, z: -2.1 },
    beams: [
      { x: -0.62, w: 0.22, z: -0.9, a: 0.7, lean: 0.52 },
      { x: -0.25, w: 0.13, z: -0.6, a: 0.45, lean: 0.46 },
      { x: 0.42, w: 0.2, z: -0.8, a: 0.4, lean: -0.3 },
    ],
    alpha: 0.6,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -1.45, h: 0.045, a: 0.4, speed: 0.004 },
      { z: -0.9, h: 0.03, a: 0.22, speed: -0.003 },
    ],
    colour: [1, 0.93, 0.8],
  },
  FLOATERS: {
    motes: { full: 26, low: 8, size: [3, 7] },
    petals: { full: 16, low: 5, size: [8, 14] },
    moteColour: [1, 0.95, 0.76],
    petalColours: [
      [1, 0.42, 0.66],
      [0.3, 0.7, 0.9],
      [1, 0.79, 0.24],
      [0.98, 0.96, 0.9],
    ],
  },
  SCREEN: {
    edge: 0.38,
    shade: [0.1, 0.08, 0.2],
    warm: [1, 0.8, 0.52],
    warmAmount: 0.17,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
