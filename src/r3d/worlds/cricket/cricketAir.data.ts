/** The air of the Cricket Pitch's stage: a sunny afternoon, the light from the upper left, the trees' shade on the near grass, dandelion seeds. */

import type { AirSpec } from '../airSpec';

export const CRICKET_AIR: AirSpec = {
  SUN: {
    colour: [1, 0.92, 0.7],
    glow: { x: -0.4, y: 0.44, size: 0.85, alpha: 0.26, z: -2.05 },
    beams: [
      { x: -0.8, w: 0.24, z: -0.8, a: 0.8, lean: 0.55 },
      { x: -0.42, w: 0.14, z: -0.6, a: 0.55, lean: 0.52 },
      { x: 0.02, w: 0.17, z: -0.45, a: 0.4, lean: 0.48 },
    ],
    alpha: 0.42,
    topShare: 0.72,
  },
  DAPPLE: {
    zFrom: 0.06,
    zTo: 0.6,
    scale: 430,
    drift: [0.009, 0.003],
    shade: [0.12, 0.24, 0.16],
    alpha: 0.32,
    clear: 0.28,
    lit: [1, 0.9, 0.55],
    litAlpha: 0.06,
  },
  MIST: {
    cards: [
      { z: -1.8, h: 0.06, a: 0.5, speed: 0.003 },
      { z: -1.05, h: 0.03, a: 0.26, speed: -0.004 },
    ],
    colour: [0.97, 0.98, 0.92],
  },
  FLOATERS: {
    motes: { full: 40, low: 12, size: [3, 8] },
    petals: { full: 9, low: 3, size: [9, 15] },
    moteColour: [1, 0.96, 0.78],
    petalColours: [
      [1, 1, 0.96],
      [0.86, 0.94, 0.5],
      [1, 0.8, 0.86],
    ],
  },
  SCREEN: {
    edge: 0.36,
    shade: [0.08, 0.13, 0.14],
    warm: [1, 0.82, 0.48],
    warmAmount: 0.09,
    coolAmount: 0.14,
    grain: 0.02,
  },
};
