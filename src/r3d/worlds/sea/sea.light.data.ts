/** The light Under the Sea: a bright day far above, coming down blue-white through the water, with the pale sand throwing a little of it back up (a row of `light/lightRows.data.ts`). */

import type { LightRow } from '../../light/lightRows.data';

export const SEA_LIGHT: LightRow = {
  time: 'noon',
  near: {
    key: { x: -0.32, y: 0.84, z: 0.5 },
    keyColour: 0xf2feff,
    fill: 0xb4dcff,
    rim: 0x9ff4ff,
    ground: 0xe9dcae,
    fog: 0x4fa9dc,
    fogShare: 0.035,
    shadow: 0x23467e,
    inkLit: 0x23315e,
    inkDeep: 0x141a40,
  },
  stage: {
    sun: [0.92, 1.0, 1.04],
    sky: [1, 1, 1],
    haze: [0.2, 0.56, 0.84],
    shadow: [0.05, 0.16, 0.34],
    ray: [0.8, 1.04, 1.16],
  },
};
