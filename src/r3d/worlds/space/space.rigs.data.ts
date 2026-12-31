/** The Space Station gang's skeletons (docs/WORLD_SPACE_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/space.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const SPACE_RIG_IDS = [
  'sp_blob',
  'sp_star',
  'sp_robot',
  'sp_ufo',
  'sp_comet',
  'sp_cat',
  'sp_suit',
  'sp_sat',
  'sp_meteor',
  'sp_planet',
] as const;
export type SpaceRigId = (typeof SPACE_RIG_IDS)[number];

export const SPACE_RIG_OF_GANG = {
  gang_sp_blob: { rig: 'sp_blob', motion: 'ground' },
  gang_sp_star: { rig: 'sp_star', motion: 'ground' },
  gang_sp_robot: { rig: 'sp_robot', motion: 'ground' },
  gang_sp_ufo: { rig: 'sp_ufo', motion: 'fly' },
  gang_sp_comet: { rig: 'sp_comet', motion: 'fly' },
  gang_sp_cat: { rig: 'sp_cat', motion: 'ground' },
  gang_sp_suit: { rig: 'sp_suit', motion: 'ground' },
  gang_sp_sat: { rig: 'sp_sat', motion: 'fly' },
  gang_sp_meteor: { rig: 'sp_meteor', motion: 'ground' },
  gang_sp_planet: { rig: 'sp_planet', motion: 'fly' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second (slow: there is little to pull them down), how far it turns with its way, how far it stands turned, and what a splash does to its colour. */
export const SPACE_RIG_KINDS: Readonly<Record<SpaceRigId, CreatureKind>> = {
  sp_blob: kind(1.5, 0.5, 0.25, [0.94, 1, 1.25]),
  sp_star: kind(1.6, 0.5, 0.2, [0.92, 1, 1.3]),
  sp_robot: kind(1.6, 0.5, 0.25, [0.92, 1.02, 1.3]),
  sp_ufo: kind(1.6, 0.4, 0.2, [0.95, 1.02, 1.25]),
  sp_comet: kind(1.9, 0.6, 0.3, [0.95, 1, 1.2]),
  sp_cat: kind(1.9, 0.8, 0.4, [0.9, 1, 1.3]),
  sp_suit: kind(1.3, 0.55, 0.25, [0.92, 1, 1.3]),
  sp_sat: kind(1.5, 0.4, 0.2, [0.92, 1, 1.3]),
  sp_meteor: kind(1.3, 0.5, 0.25, [0.72, 0.8, 1.05]),
  sp_planet: kind(0.9, 0.35, 0.15, [0.86, 0.96, 1.2]),
};

/** The ones whose stride is a leap. */
export const SPACE_HOPPERS: readonly SpaceRigId[] = ['sp_blob', 'sp_suit'];
