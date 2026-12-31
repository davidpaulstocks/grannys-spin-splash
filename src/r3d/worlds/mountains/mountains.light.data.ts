/** The Mountains' time of day: a crisp morning, a hard clean sun low on the left, blue in every shadow, snow throwing light back up (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const MOUNTAINS_LIGHT: LightRow = {
  time: 'morning',
  near: {
    key: { x: -0.62, y: 0.6, z: 0.6 },
    keyColour: 0xfffaec,
    fill: 0xcfe2ff,
    rim: 0xffe6b0,
    ground: 0xcfe0b0,
    fog: 0xe4effb,
    fogShare: 0.02,
    shadow: 0x4a5a80,
    inkLit: 0x3c3a5c,
    inkDeep: 0x1f2140,
  },
  stage: {
    sun: [1.05, 1.02, 0.97],
    sky: [0.98, 1.01, 1.06],
    haze: [0.84, 0.92, 1.04],
    shadow: [0.18, 0.26, 0.4],
    ray: [1.05, 1.03, 0.92],
  },
};
