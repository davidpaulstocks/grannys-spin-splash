/** The air of Dinosaur Valley's stage: a long warm sun from the left, steam lying low over the ferns, sparks and spores. */

import type { AirSpec } from '../airSpec';

export const DINO_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.86, 0.6],
    glow: { x: -0.5, y: 0.5, size: 0.8, alpha: 0.42, z: -2.1 },
    beams: [
      { x: -0.62, w: 0.2, z: -0.95, a: 0.75, lean: 0.52 },
      { x: -0.26, w: 0.12, z: -0.6, a: 0.5, lean: 0.48 },
      { x: 0.2, w: 0.2, z: -0.8, a: 0.4, lean: 0.46 },
    ],
    alpha: 0.6,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -2.0, h: 0.06, a: 0.6, speed: 0.005 },
      { z: -1.1, h: 0.034, a: 0.3, speed: -0.004 },
    ],
    colour: [1, 0.93, 0.84],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 8] },
    petals: { full: 9, low: 3, size: [7, 13] },
    moteColour: [1, 0.8, 0.5],
    petalColours: [
      [0.62, 0.78, 0.4],
      [0.46, 0.68, 0.42],
      [0.98, 0.72, 0.76],
    ],
  },
  SCREEN: {
    edge: 0.38,
    shade: [0.12, 0.1, 0.18],
    warm: [1, 0.82, 0.56],
    warmAmount: 0.14,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
