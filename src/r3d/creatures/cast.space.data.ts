/** The Space Station's own still models (`tools/r3d/models/c_golden_planet.py` and `c_shooting_star.py`): its treat and its big surprise. Its gang are rigs (`worlds/space/space.rigs.data.ts`). */

import type { CreatureKind } from './cast.data';

export const SPACE_CREATURES = {
  golden_planet: {
    look: 'plain',
    hz: 1,
    turn: 0.2,
    rest: 0.1,
    limbs: {},
    wet: [0.95, 1, 1.3],
    spin: 1.5,
    idle: { nod: 0.06, sway: 0.08, rise: 0.05 },
  },
  shooting_star: {
    look: 'plain',
    hz: 0.8,
    turn: 0.4,
    rest: 0.2,
    limbs: {},
    wet: [0.9, 0.98, 1.3],
    idle: { nod: 0.08, sway: 0.16, rise: 0.06 },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
