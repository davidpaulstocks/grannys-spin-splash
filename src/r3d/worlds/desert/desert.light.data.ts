/** The Desert's time of day: the sun just touching the dunes, coral on the lit side and violet in the shade (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const DESERT_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.6, y: 0.52, z: 0.66 },
    keyColour: 0xffe6cc,
    fill: 0xd8ccff,
    rim: 0xff9f6e,
    ground: 0xf0b088,
    fog: 0xf7bfa0,
    fogShare: 0.035,
    shadow: 0x5c3468,
    inkLit: 0x5a2848,
    inkDeep: 0x2a1a4a,
  },
  stage: {
    sun: [1.05, 0.98, 0.93],
    sky: [1.02, 0.98, 0.98],
    haze: [1.0, 0.77, 0.68],
    shadow: [0.32, 0.15, 0.34],
    ray: [1.2, 0.88, 0.66],
  },
};
