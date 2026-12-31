/** The air of the Mountains' stage: a clean low sun from the left, cloud lying in the valley under the rim, seeds and a petal or two on the wind. */

import type { AirSpec } from '../airSpec';

export const MOUNTAINS_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.96, 0.82],
    glow: { x: -0.7, y: 0.6, size: 0.7, alpha: 0.34, z: -2.4 },
    beams: [
      { x: -0.7, w: 0.18, z: -1.1, a: 0.55, lean: 0.56 },
      { x: -0.3, w: 0.12, z: -0.7, a: 0.4, lean: 0.52 },
    ],
    alpha: 0.45,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -2.4, h: 0.05, a: 0.7, speed: 0.004 },
      { z: -1.96, h: 0.022, a: 0.4, speed: -0.003 },
    ],
    colour: [0.95, 0.98, 1],
  },
  FLOATERS: {
    motes: { full: 26, low: 8, size: [3, 7] },
    petals: { full: 8, low: 3, size: [6, 11] },
    moteColour: [1, 1, 0.94],
    petalColours: [
      [1, 1, 1],
      [0.98, 0.72, 0.82],
      [1, 0.86, 0.44],
    ],
  },
  SCREEN: {
    edge: 0.3,
    shade: [0.08, 0.14, 0.28],
    warm: [1, 0.93, 0.74],
    warmAmount: 0.08,
    coolAmount: 0.14,
    grain: 0.014,
  },
};
