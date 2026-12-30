/** The Football Stadium's own still model (`tools/r3d/models/c_golden_football.py`): its treat, which turns as it goes. Its gang are rigs (`worlds/stadium/stadiumRigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const STADIUM_CREATURES = {
  golden_football: {
    look: 'plain',
    hz: 1,
    turn: 0.2,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    spin: 1.9,
    idle: { nod: 0.07, sway: 0.08, rise: 0.05 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
