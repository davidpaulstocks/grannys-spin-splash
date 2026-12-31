/** The Train's row in `light/lightRows.data.ts`: a gold late afternoon through the carriage windows, warm lamps, honey wood under everything. */

import type { LightRow } from '../../light/lightRows.data';

export const TRAIN_LIGHT: LightRow = {
  time: 'golden',
  near: {
    key: { x: -0.55, y: 0.6, z: 0.68 },
    keyColour: 0xffe6bd,
    fill: 0xe6d8ff,
    rim: 0xffc56e,
    ground: 0xb99ad0,
    fog: 0xf0dcc0,
    fogShare: 0.02,
    shadow: 0x4a3858,
    inkLit: 0x58304a,
    inkDeep: 0x2a1c40,
  },
  stage: {
    sun: [1.05, 0.98, 0.9],
    sky: [1.05, 0.98, 0.9],
    haze: [0.96, 0.86, 0.74],
    shadow: [0.24, 0.16, 0.3],
    ray: [1.05, 0.92, 0.66],
  },
};
