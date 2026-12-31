/** The Mountains gang's skeletons (docs/WORLD_MOUNTAINS_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/mountains.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const MOUNTAINS_RIG_IDS = [
  'mt_cheese',
  'mt_boot',
  'mt_glider',
  'mt_eagle',
  'mt_marmot',
  'mt_goat',
  'mt_clock',
  'mt_horn',
  'mt_bernard',
  'mt_peak',
] as const;
export type MountainsRigId = (typeof MOUNTAINS_RIG_IDS)[number];

export const MOUNTAINS_RIG_OF_GANG = {
  gang_mt_cheese: { rig: 'mt_cheese', motion: 'ground' },
  gang_mt_boot: { rig: 'mt_boot', motion: 'ground' },
  gang_mt_glider: { rig: 'mt_glider', motion: 'fly' },
  gang_mt_eagle: { rig: 'mt_eagle', motion: 'fly' },
  gang_mt_marmot: { rig: 'mt_marmot', motion: 'ground' },
  gang_mt_goat: { rig: 'mt_goat', motion: 'ground' },
  gang_mt_clock: { rig: 'mt_clock', motion: 'ground' },
  gang_mt_horn: { rig: 'mt_horn', motion: 'ground' },
  gang_mt_bernard: { rig: 'mt_bernard', motion: 'ground' },
  gang_mt_peak: { rig: 'mt_peak', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour (fur and leather go dark, snow goes blue). */
export const MOUNTAINS_RIG_KINDS: Readonly<Record<MountainsRigId, CreatureKind>> = {
  mt_cheese: kind(1.9, 0.5, 0.25, [0.95, 1, 1.3]),
  mt_boot: kind(1.8, 0.55, 0.25, [0.82, 0.92, 1.25]),
  mt_glider: kind(1.5, 0.5, 0.22, [0.88, 0.98, 1.3]),
  mt_eagle: kind(2.1, 0.7, 0.35, [0.85, 0.95, 1.35]),
  mt_marmot: kind(2.2, 0.8, 0.45, [0.88, 0.97, 1.3]),
  mt_goat: kind(1.8, 0.6, 0.32, [0.86, 0.94, 1.2]),
  mt_clock: kind(1.6, 0.5, 0.22, [0.86, 0.94, 1.25]),
  mt_horn: kind(1.5, 0.5, 0.25, [0.88, 0.96, 1.25]),
  mt_bernard: kind(1.3, 0.55, 0.25, [0.86, 0.93, 1.2]),
  mt_peak: kind(0.9, 0.45, 0.2, [0.78, 0.84, 1.05]),
};

/** The ones whose stride is a leap. */
export const MOUNTAINS_HOPPERS: readonly MountainsRigId[] = ['mt_marmot'];
