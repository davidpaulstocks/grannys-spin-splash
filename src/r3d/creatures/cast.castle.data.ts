/** The Castle's own still models (`tools/r3d/models/c_golden_key.py` and `c_royal_banner.py`): its treat and its big surprise. Its gang are rigs (`worlds/castle/castle.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const CASTLE_CREATURES = {
  golden_key: {
    look: 'plain',
    hz: 1,
    turn: 0.2,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    spin: 1.9,
    idle: { nod: 0.07, sway: 0.08, rise: 0.05 },
  },
  royal_banner: {
    look: 'plain',
    hz: 0.7,
    turn: 0.4,
    rest: 0.25,
    limbs: {},
    wet: [0.86, 0.94, 1.25],
    idle: { nod: 0.1, sway: 0.14, rise: 0.04 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
