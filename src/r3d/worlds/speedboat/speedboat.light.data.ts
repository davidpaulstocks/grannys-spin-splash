/** The Speedboat's time of day: golden hour out on the bay, the sun low ahead on the left, cool light back up off the water (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const SPEEDBOAT_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.6, y: 0.5, z: 0.66 },
    keyColour: 0xffe6b4,
    fill: 0xbfe0f6,
    rim: 0xffc27a,
    ground: 0x9cc9dc,
    fog: 0xffdcbc,
    fogShare: 0.02,
    shadow: 0x6a4a5e,
    inkLit: 0x4a3044,
    inkDeep: 0x1f2140,
  },
  stage: {
    sun: [1.08, 0.97, 0.86],
    sky: [0.99, 0.97, 1.02],
    haze: [1.0, 0.86, 0.74],
    shadow: [0.3, 0.18, 0.28],
    ray: [1.15, 0.94, 0.66],
  },
};
