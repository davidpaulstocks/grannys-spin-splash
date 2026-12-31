/** The Beach's time of day: noon in high summer, a hard clear sun on the left, the sand throwing warm light back up (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const BEACH_LIGHT: LightRow = {
  time: 'noon',
  near: {
    key: { x: -0.5, y: 0.74, z: 0.62 },
    keyColour: 0xfff8e2,
    fill: 0xd2ecff,
    rim: 0xfff0c0,
    ground: 0xf2d79a,
    fog: 0xeaf6fb,
    fogShare: 0.02,
    shadow: 0x7a5f58,
    inkLit: 0x4a3b48,
    inkDeep: 0x1f2440,
  },
  stage: {
    sun: [1.05, 1.02, 0.97],
    sky: [0.98, 1.01, 1.08],
    haze: [0.9, 0.96, 1.0],
    shadow: [0.36, 0.24, 0.24],
    ray: [1.1, 1.05, 0.9],
  },
};
