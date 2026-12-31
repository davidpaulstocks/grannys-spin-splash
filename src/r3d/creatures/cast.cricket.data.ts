/** The Cricket Pitch's own still model (`tools/r3d/models/c_golden_cricket_ball.py`): its treat, which turns as it goes. Its gang are rigs (`worlds/cricket/cricketRigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const CRICKET_CREATURES = {
  golden_cricket_ball: {
    look: 'plain',
    hz: 1,
    turn: 0.2,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    spin: 2.4,
    idle: { nod: 0.07, sway: 0.08, rise: 0.05 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
