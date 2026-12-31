/** The Mountains' own still models (`tools/r3d/models/c_golden_cowbell.py` and `c_fluffy_cloud.py`): its treat and the cloud that rains on you. Its gang are rigs (`worlds/mountains/mountains.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const MOUNTAINS_CREATURES = {
  golden_cowbell: {
    look: 'plain',
    hz: 1.1,
    turn: 0.25,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    idle: { nod: 0.06, sway: 0.2, rise: 0.04 },
  },
  fluffy_cloud: {
    look: 'plain',
    hz: 0.7,
    turn: 0.3,
    rest: 0.12,
    limbs: {},
    wet: [0.8, 0.9, 1.15],
    idle: { nod: 0.04, sway: 0.05, rise: 0.06 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
