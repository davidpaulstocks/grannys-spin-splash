/** The Pirate Ship's time of day: the golden hour at sea, the sun low on the right, the honey deck throwing warm light back up (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const SHIP_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: 0.56, y: 0.66, z: 0.62 },
    keyColour: 0xfff0d0,
    fill: 0xcfe2f6,
    rim: 0xffd890,
    ground: 0xe0a870,
    fog: 0xfde6cc,
    fogShare: 0.02,
    shadow: 0x74505e,
    inkLit: 0x4a3044,
    inkDeep: 0x211f3c,
  },
  stage: {
    sun: [1.06, 0.97, 0.88],
    sky: [1.02, 0.98, 1.0],
    haze: [1.0, 0.92, 0.82],
    shadow: [0.3, 0.16, 0.24],
    ray: [1.15, 1.0, 0.75],
  },
};
