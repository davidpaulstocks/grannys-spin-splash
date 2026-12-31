/** The Jungle's own still model (`tools/r3d/models/c_golden_idol.py`): its treat, which rocks as it hops. Its gang are rigs (`worlds/jungle/jungle.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const JUNGLE_CREATURES = {
  golden_idol: {
    look: 'plain',
    hz: 1.2,
    turn: 0.35,
    rest: 0.2,
    limbs: {},
    wet: [0.95, 1, 1.3],
    idle: { nod: 0.06, sway: 0.1, rise: 0.04 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
