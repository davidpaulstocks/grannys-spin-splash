/** The Wild West gang's skeletons (docs/WORLD_SALOON_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/saloon.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const SALOON_RIG_IDS = [
  'sa_can',
  'sa_tumble',
  'sa_buzzard',
  'sa_sock',
  'sa_cart',
  'sa_raccoon',
  'sa_cactus',
  'sa_star',
  'sa_doors',
  'sa_piano',
] as const;
export type SaloonRigId = (typeof SALOON_RIG_IDS)[number];

const ground = (rig: SaloonRigId): { readonly rig: SaloonRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const SALOON_RIG_OF_GANG = {
  gang_sa_can: ground('sa_can'),
  gang_sa_tumble: ground('sa_tumble'),
  gang_sa_buzzard: { rig: 'sa_buzzard', motion: 'fly' },
  gang_sa_sock: ground('sa_sock'),
  gang_sa_cart: ground('sa_cart'),
  gang_sa_raccoon: ground('sa_raccoon'),
  gang_sa_cactus: ground('sa_cactus'),
  gang_sa_star: ground('sa_star'),
  gang_sa_doors: ground('sa_doors'),
  gang_sa_piano: ground('sa_piano'),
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
export const SALOON_RIG_KINDS: Readonly<Record<SaloonRigId, CreatureKind>> = {
  sa_can: kind(1.9, 0.5, 0.3, [0.95, 1, 1.4]),
  sa_tumble: kind(1.6, 0.42, 0.3, [0.8, 0.85, 1.15]),
  sa_buzzard: kind(2.2, 0.8, 0.4, [0.8, 0.9, 1.25]),
  sa_sock: kind(1.2, 0.8, 0.35, [0.9, 1, 1.35]),
  sa_cart: kind(1.8, 0.6, 0.4, [0.9, 1, 1.35]),
  sa_raccoon: kind(2, 0.75, 0.3, [0.85, 0.95, 1.3]),
  sa_cactus: kind(1.4, 0.5, 0.25, [0.9, 1.05, 1.3]),
  sa_star: kind(1.2, 0.55, 0.2, [0.95, 1, 1.3]),
  sa_doors: kind(1, 0.55, 0.2, [0.85, 0.9, 1.2]),
  sa_piano: kind(0.8, 0.5, 0.25, [0.9, 0.95, 1.25]),
};

/** The one whose stride is a leap. */
export const SALOON_HOPPERS: readonly SaloonRigId[] = ['sa_can'];
