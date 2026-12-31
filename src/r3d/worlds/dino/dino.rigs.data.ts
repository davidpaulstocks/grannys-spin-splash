/** Dinosaur Valley's gang's skeletons (docs/WORLD_DINO_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/dino.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const DINO_RIG_IDS = [
  'di_egg',
  'di_ammo',
  'di_ptero',
  'di_skull',
  'di_fern',
  'di_raptor',
  'di_mammoth',
  'di_lava',
  'di_trike',
  'di_long',
] as const;
export type DinoRigId = (typeof DINO_RIG_IDS)[number];

const ground = (rig: DinoRigId): { readonly rig: DinoRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const DINO_RIG_OF_GANG = {
  gang_di_egg: ground('di_egg'),
  gang_di_ammo: ground('di_ammo'),
  gang_di_ptero: { rig: 'di_ptero', motion: 'fly' },
  gang_di_skull: ground('di_skull'),
  gang_di_fern: ground('di_fern'),
  gang_di_raptor: ground('di_raptor'),
  gang_di_mammoth: ground('di_mammoth'),
  gang_di_lava: ground('di_lava'),
  gang_di_trike: ground('di_trike'),
  gang_di_long: ground('di_long'),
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
export const DINO_RIG_KINDS: Readonly<Record<DinoRigId, CreatureKind>> = {
  di_egg: kind(1.9, 0.55, 0.25, [0.92, 0.98, 1.3]),
  di_ammo: kind(1.5, 0.5, 0.3, [0.85, 0.95, 1.25]),
  di_ptero: kind(2, 0.8, 0.35, [0.85, 0.92, 1.25]),
  di_skull: kind(1.8, 0.5, 0.25, [0.88, 0.95, 1.25]),
  di_fern: kind(1.3, 0.55, 0.3, [0.85, 1, 1.25]),
  di_raptor: kind(2.2, 0.8, 0.35, [0.85, 0.92, 1.25]),
  di_mammoth: kind(1.7, 0.7, 0.35, [0.82, 0.9, 1.2]),
  di_lava: kind(1.5, 0.5, 0.2, [0.7, 0.8, 1.1]),
  di_trike: kind(1.4, 0.7, 0.35, [0.85, 0.92, 1.25]),
  di_long: kind(0.8, 0.5, 0.25, [0.9, 0.95, 1.2]),
};

/** Those whose stride is a leap. */
export const DINO_HOPPERS: readonly DinoRigId[] = ['di_egg', 'di_skull', 'di_lava'];
