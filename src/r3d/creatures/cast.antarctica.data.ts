/** Antarctica's own still models (`tools/r3d/models/c_golden_fish.py`, `c_snow_globe.py`): its treat, a golden fish, which spins as it falls, and its big surprise, a snow globe. Its gang are rigs (`worlds/antarctica/antarctica.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const ANTARCTICA_CREATURES = {
  golden_fish: {
    look: 'plain',
    hz: 1.6,
    turn: 0.4,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    spin: 1.9,
    idle: { nod: 0.07, sway: 0.08, rise: 0.05 },
  },
  snow_globe: {
    look: 'plain',
    hz: 0.8,
    turn: 0.25,
    rest: 0.1,
    limbs: {},
    wet: [0.92, 1, 1.24],
    idle: { nod: 0.04, sway: 0.09, rise: 0.04 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
