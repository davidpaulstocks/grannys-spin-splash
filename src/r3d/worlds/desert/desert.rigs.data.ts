/** The Desert gang's skeletons (docs/WORLD_DESERT_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/desert.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const DESERT_RIG_IDS = [
  'de_scarab',
  'de_melon',
  'de_rug',
  'de_devil',
  'de_meerkat',
  'de_cat',
  'de_cobra',
  'de_mummy',
  'de_tomb',
  'de_pyramid',
] as const;
export type DesertRigId = (typeof DESERT_RIG_IDS)[number];

const ground = (rig: DesertRigId): { readonly rig: DesertRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});
const fly = (rig: DesertRigId): { readonly rig: DesertRigId; readonly motion: 'fly' } => ({
  rig,
  motion: 'fly',
});

export const DESERT_RIG_OF_GANG = {
  gang_de_scarab: ground('de_scarab'),
  gang_de_melon: ground('de_melon'),
  gang_de_rug: fly('de_rug'),
  gang_de_devil: fly('de_devil'),
  gang_de_meerkat: ground('de_meerkat'),
  gang_de_cat: ground('de_cat'),
  gang_de_cobra: ground('de_cobra'),
  gang_de_mummy: ground('de_mummy'),
  gang_de_tomb: ground('de_tomb'),
  gang_de_pyramid: ground('de_pyramid'),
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
export const DESERT_RIG_KINDS: Readonly<Record<DesertRigId, CreatureKind>> = {
  de_scarab: kind(2.2, 0.7, 0.3, [0.9, 1, 1.3]),
  de_melon: kind(1.8, 0.45, 0.3, [0.95, 1, 1.35]),
  de_rug: kind(1.7, 0.5, 0.3, [0.9, 0.95, 1.3]),
  de_devil: kind(1.8, 0.35, 0.15, [0.85, 0.85, 1.15]),
  de_meerkat: kind(2.1, 0.75, 0.3, [0.85, 0.95, 1.3]),
  de_cat: kind(1.8, 0.75, 0.4, [0.95, 1.05, 1.35]),
  de_cobra: kind(1.5, 0.55, 0.3, [0.9, 1, 1.3]),
  de_mummy: kind(1.1, 0.6, 0.3, [0.85, 0.95, 1.25]),
  de_tomb: kind(1, 0.5, 0.25, [0.9, 0.95, 1.25]),
  de_pyramid: kind(0.8, 0.45, 0.2, [0.85, 0.9, 1.2]),
};

/** Those whose stride is a leap. */
export const DESERT_HOPPERS: readonly DesertRigId[] = ['de_melon', 'de_cobra'];
