/** The Cricket Pitch's time of day: a fine afternoon a little before tea, the sun on the left (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const CRICKET_LIGHT: LightRow = {
  time: 'afternoon',
  near: {
    key: { x: -0.6, y: 0.62, z: 0.6 },
    keyColour: 0xfff4d6,
    fill: 0xd6e8ff,
    rim: 0xffe0a0,
    ground: 0xcfd98c,
    fog: 0xeef0cc,
    fogShare: 0.03,
    shadow: 0x2f5a4e,
    inkLit: 0x4e3a40,
    inkDeep: 0x1f2440,
  },
  stage: {
    sun: [1.05, 1.02, 0.98],
    sky: [0.96, 1.0, 1.12],
    haze: [0.97, 0.98, 0.88],
    shadow: [0.12, 0.26, 0.22],
    ray: [1.1, 1.03, 0.86],
  },
};
