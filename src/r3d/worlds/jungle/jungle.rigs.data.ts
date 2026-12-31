/** The Jungle gang's skeletons (docs/WORLD_JUNGLE_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/jungle.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const JUNGLE_RIG_IDS = [
  'ju_frog',
  'ju_nana',
  'ju_macaw',
  'ju_fruit',
  'ju_snake',
  'ju_beetle',
  'ju_monkey',
  'ju_mask',
  'ju_tiger',
  'ju_curtain',
] as const;
export type JungleRigId = (typeof JUNGLE_RIG_IDS)[number];

const ground = (rig: JungleRigId): { readonly rig: JungleRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const JUNGLE_RIG_OF_GANG = {
  gang_ju_frog: ground('ju_frog'),
  gang_ju_nana: ground('ju_nana'),
  gang_ju_macaw: { rig: 'ju_macaw', motion: 'fly' },
  gang_ju_fruit: ground('ju_fruit'),
  gang_ju_snake: ground('ju_snake'),
  gang_ju_beetle: ground('ju_beetle'),
  gang_ju_monkey: ground('ju_monkey'),
  gang_ju_mask: ground('ju_mask'),
  gang_ju_tiger: ground('ju_tiger'),
  gang_ju_curtain: ground('ju_curtain'),
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour. */
export const JUNGLE_RIG_KINDS: Readonly<Record<JungleRigId, CreatureKind>> = {
  ju_frog: kind(1.9, 0.5, 0.3, [0.8, 0.95, 1.2]),
  ju_nana: kind(1.7, 0.42, 0.2, [0.95, 1, 1.45]),
  ju_macaw: kind(2.2, 0.8, 0.4, [0.85, 0.95, 1.35]),
  ju_fruit: kind(1.9, 0.5, 0.25, [0.85, 0.95, 1.25]),
  ju_snake: kind(1.2, 0.6, 0.3, [0.85, 0.95, 1.2]),
  ju_beetle: kind(1.8, 0.5, 0.25, [0.85, 1, 1.3]),
  ju_monkey: kind(2, 0.75, 0.3, [0.85, 0.95, 1.35]),
  ju_mask: kind(1.4, 0.5, 0.25, [0.88, 0.96, 1.3]),
  ju_tiger: kind(1.7, 0.8, 0.45, [0.82, 0.94, 1.2]),
  ju_curtain: kind(0.8, 0.45, 0.2, [0.85, 0.95, 1.2]),
};

/** The ones whose stride is a leap. */
export const JUNGLE_HOPPERS: readonly JungleRigId[] = ['ju_frog', 'ju_nana', 'ju_fruit'];
