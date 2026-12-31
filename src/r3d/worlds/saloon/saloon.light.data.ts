/** The Wild West's time of day: the last hour of a hot day, everything gold on the lit side and violet in the shade (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const SALOON_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.64, y: 0.54, z: 0.62 },
    keyColour: 0xffeccc,
    fill: 0xd6d4f6,
    rim: 0xffbe7a,
    ground: 0xe8bd8c,
    fog: 0xf6cfa6,
    fogShare: 0.035,
    shadow: 0x5a3a5c,
    inkLit: 0x5a2e40,
    inkDeep: 0x271c44,
  },
  stage: {
    sun: [1.06, 1.0, 0.92],
    sky: [1.03, 0.99, 0.95],
    haze: [0.99, 0.84, 0.7],
    shadow: [0.3, 0.17, 0.26],
    ray: [1.18, 0.98, 0.72],
  },
};
