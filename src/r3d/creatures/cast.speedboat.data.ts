/** The Speedboat's own still model (`tools/r3d/models/c_golden_anchor.py`): its treat, a golden anchor, which spins as it falls. Its gang are rigs (`worlds/speedboat/speedboat.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const SPEEDBOAT_CREATURES = {
  golden_anchor: {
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
