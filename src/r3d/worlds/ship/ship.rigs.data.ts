/** The Pirate Ship gang's skeletons (docs/WORLD_SHIP_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/ship.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const SHIP_RIG_IDS = [
  'sh_ball',
  'sh_flag',
  'sh_sail',
  'sh_barrel',
  'sh_cat',
  'sh_crab',
  'sh_wheel',
  'sh_net',
  'sh_kraken',
  'sh_chest',
] as const;
export type ShipRigId = (typeof SHIP_RIG_IDS)[number];

export const SHIP_RIG_OF_GANG = {
  gang_sh_ball: { rig: 'sh_ball', motion: 'ground' },
  gang_sh_flag: { rig: 'sh_flag', motion: 'fly' },
  gang_sh_sail: { rig: 'sh_sail', motion: 'fly' },
  gang_sh_barrel: { rig: 'sh_barrel', motion: 'ground' },
  gang_sh_cat: { rig: 'sh_cat', motion: 'ground' },
  gang_sh_crab: { rig: 'sh_crab', motion: 'ground' },
  gang_sh_wheel: { rig: 'sh_wheel', motion: 'ground' },
  gang_sh_net: { rig: 'sh_net', motion: 'fly' },
  gang_sh_kraken: { rig: 'sh_kraken', motion: 'ground' },
  gang_sh_chest: { rig: 'sh_chest', motion: 'ground' },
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
export const SHIP_RIG_KINDS: Readonly<Record<ShipRigId, CreatureKind>> = {
  sh_ball: kind(1.9, 0.5, 0.25, [0.9, 1, 1.3]),
  sh_flag: kind(1.5, 0.5, 0.2, [0.88, 0.96, 1.3]),
  sh_sail: kind(1.2, 0.45, 0.2, [0.86, 0.94, 1.25]),
  sh_barrel: kind(1.5, 0.55, 0.25, [0.85, 0.95, 1.25]),
  sh_cat: kind(2.1, 0.8, 0.4, [0.85, 0.95, 1.3]),
  sh_crab: kind(2.1, 0.45, 0.2, [0.9, 1, 1.3]),
  sh_wheel: kind(1.6, 0.5, 0.25, [0.88, 0.96, 1.25]),
  sh_net: kind(1.7, 0.5, 0.2, [0.88, 1, 1.3]),
  sh_kraken: kind(1.4, 0.5, 0.2, [0.92, 1, 1.35]),
  sh_chest: kind(0.9, 0.5, 0.2, [0.85, 0.92, 1.2]),
};

/** The ones whose stride is a leap. */
export const SHIP_HOPPERS: readonly ShipRigId[] = ['sh_ball'];
