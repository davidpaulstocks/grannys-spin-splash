/** The Office's row in `light/lightRows.data.ts`: ten in the morning, clean sun through tall windows, cool fill off the carpet. */

import type { LightRow } from '../../light/lightRows.data';

export const OFFICE_LIGHT: LightRow = {
  time: 'morning',
  near: {
    key: { x: -0.6, y: 0.66, z: 0.62 },
    keyColour: 0xfff6e2,
    fill: 0xd8e6ff,
    rim: 0xffe2b0,
    ground: 0xbcd2c6,
    fog: 0xeee9dc,
    fogShare: 0.02,
    shadow: 0x3f4a66,
    inkLit: 0x50304a,
    inkDeep: 0x222046,
  },
  stage: {
    sun: [1.03, 1.0, 0.95],
    sky: [1.02, 1.0, 0.97],
    haze: [0.95, 0.93, 0.88],
    shadow: [0.2, 0.22, 0.32],
    ray: [1.05, 1.0, 0.85],
  },
};
