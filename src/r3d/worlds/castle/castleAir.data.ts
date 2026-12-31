/** The air of the Castle's hall: cool shafts falling from the tall windows on the left, warm dust over the torches, a thin haze at the far wall. */

import type { AirSpec } from '../airSpec';

export const CASTLE_AIR: AirSpec = {
  SUN: {
    colour: [0.8, 0.9, 1],
    glow: { x: -0.6, y: 0.5, size: 0.7, alpha: 0.24, z: -1.4 },
    beams: [
      { x: -0.66, w: 0.2, z: -1.5, a: 0.95, lean: 0.6 },
      { x: -0.4, w: 0.2, z: -1.0, a: 1.1, lean: 0.62 },
      { x: -0.05, w: 0.22, z: -0.6, a: 0.6, lean: 0.6 },
    ],
    alpha: 0.6,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [{ z: -1.9, h: 0.045, a: 0.3, speed: 0.003 }],
    colour: [0.86, 0.82, 0.96],
  },
  FLOATERS: {
    motes: { full: 34, low: 11, size: [3, 7] },
    petals: { full: 6, low: 2, size: [6, 10] },
    moteColour: [1, 0.86, 0.6],
    petalColours: [
      [0.93, 0.44, 0.5],
      [1, 0.82, 0.4],
      [0.62, 0.72, 0.98],
    ],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.09, 0.07, 0.2],
    warm: [1, 0.8, 0.54],
    warmAmount: 0.13,
    coolAmount: 0.14,
    grain: 0.018,
  },
};
