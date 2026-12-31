/** The loot every world throws, as models (docs/UNIFY3D_2026-12-30.md, `tools/r3d/models/c_*.py`): things, not creatures, so they turn round as they go and wear no face. */

import type { CreatureKind } from './cast.data';

/** Radians a second a thing turns. */
const SPIN = 1.9;

const thing = (look: CreatureKind['look'], hz: number, wet: CreatureKind['wet']): CreatureKind => ({
  look,
  hz,
  turn: 0.2,
  rest: 0.1,
  limbs: {},
  wet,
  spin: SPIN,
  idle: { nod: 0.07, sway: 0.08, rise: 0.05 },
});

export const LOOT_CREATURES = {
  trophy: { ...thing('plain', 1, [0.95, 1, 1.3]), gold: true },
  crown: { ...thing('plain', 1, [0.95, 1, 1.3]), gold: true },
  cupcake: thing('plain', 1.1, [0.95, 0.95, 1.1]),
  // The Office's big surprise: it keeps its icing to the front.
  doughnut: { ...thing('plain', 1.1, [0.95, 0.95, 1.1]), turn: 0.4, spin: 0 },
} satisfies Readonly<Record<string, CreatureKind>>;

/** Whether `id` is loot: never waited for by a first screen, and a painting again when the switch is off. */
export const isLoot = (id: string): boolean => Object.hasOwn(LOOT_CREATURES, id);
