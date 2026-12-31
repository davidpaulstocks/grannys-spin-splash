/** The air of the Jungle's stage: long shafts of morning light through the canopy, mist lying among the trees, leaf shade on the near moss, pollen and slow leaves. */

import type { AirSpec } from '../airSpec';

export const JUNGLE_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.96, 0.68],
    glow: { x: -0.34, y: 0.5, size: 0.8, alpha: 0.4, z: -2.1 },
    beams: [
      { x: -0.72, w: 0.16, z: -1.3, a: 0.95, lean: 0.5 },
      { x: -0.36, w: 0.1, z: -1.0, a: 0.8, lean: 0.47 },
      { x: -0.08, w: 0.17, z: -0.75, a: 0.6, lean: 0.45 },
      { x: 0.36, w: 0.12, z: -0.9, a: 0.55, lean: 0.42 },
    ],
    alpha: 0.6,
    topShare: 0.74,
  },
  DAPPLE: {
    zFrom: 0.02,
    zTo: 0.6,
    scale: 400,
    drift: [0.008, 0.003],
    shade: [0.08, 0.26, 0.2],
    alpha: 0.34,
    clear: 0.3,
    lit: [1, 0.95, 0.6],
    litAlpha: 0.07,
  },
  MIST: {
    cards: [
      { z: -2.4, h: 0.09, a: 0.62, speed: 0.004 },
      { z: -1.62, h: 0.05, a: 0.46, speed: -0.005 },
      { z: -1.0, h: 0.03, a: 0.24, speed: 0.004 },
    ],
    colour: [0.93, 1, 0.9],
  },
  FLOATERS: {
    motes: { full: 40, low: 12, size: [3, 8] },
    petals: { full: 9, low: 3, size: [9, 15] },
    moteColour: [1, 1, 0.72],
    petalColours: [
      [0.62, 0.84, 0.36],
      [1, 0.62, 0.8],
      [0.96, 0.82, 0.4],
    ],
  },
  SCREEN: {
    edge: 0.42,
    shade: [0.03, 0.16, 0.14],
    warm: [1, 0.92, 0.5],
    warmAmount: 0.1,
    coolAmount: 0.12,
    grain: 0.02,
  },
};
