/** The Haunted House's own still model (`tools/r3d/models/c_golden_sweet.py`): its treat. Its gang are rigs (`worlds/haunted/haunted.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const HAUNTED_CREATURES = {
  golden_sweet: {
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
