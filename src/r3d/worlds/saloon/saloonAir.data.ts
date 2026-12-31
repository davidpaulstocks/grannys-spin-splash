/** The air of the Wild West's stage: a low sun over the canyon, long golden beams, dust that hangs over the street. */

import type { AirSpec } from '../airSpec';

export const SALOON_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.84, 0.54],
    glow: { x: -0.36, y: 0.5, size: 0.8, alpha: 0.46, z: -2.1 },
    beams: [
      { x: -0.55, w: 0.2, z: -0.95, a: 0.7, lean: 0.5 },
      { x: -0.2, w: 0.12, z: -0.6, a: 0.5, lean: 0.46 },
      { x: 0.3, w: 0.2, z: -0.8, a: 0.45, lean: 0.44 },
    ],
    alpha: 0.6,
    topShare: 0.72,
  },
  DAPPLE: null,
  MIST: {
    cards: [
      { z: -1.5, h: 0.05, a: 0.5, speed: 0.006 },
      { z: -0.95, h: 0.032, a: 0.3, speed: -0.004 },
    ],
    colour: [1, 0.9, 0.72],
  },
  FLOATERS: {
    motes: { full: 34, low: 10, size: [3, 8] },
    petals: { full: 9, low: 3, size: [6, 11] },
    moteColour: [1, 0.9, 0.62],
    petalColours: [
      [0.86, 0.68, 0.36],
      [0.78, 0.56, 0.3],
      [0.93, 0.79, 0.48],
    ],
  },
  SCREEN: {
    edge: 0.4,
    shade: [0.18, 0.08, 0.16],
    warm: [1, 0.78, 0.48],
    warmAmount: 0.16,
    coolAmount: 0.12,
    grain: 0.02,
  },
};
