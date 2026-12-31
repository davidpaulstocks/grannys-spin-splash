/** The Beach gang's skeletons (docs/WORLD_BEACH_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/beach.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const BEACH_RIG_IDS = [
  'be_ball',
  'be_cone',
  'be_brolly',
  'be_towel',
  'be_pelican',
  'be_board',
  'be_chair',
  'be_jelly',
  'be_hermit',
  'be_castle',
] as const;
export type BeachRigId = (typeof BEACH_RIG_IDS)[number];

export const BEACH_RIG_OF_GANG = {
  gang_be_ball: { rig: 'be_ball', motion: 'ground' },
  gang_be_cone: { rig: 'be_cone', motion: 'ground' },
  gang_be_brolly: { rig: 'be_brolly', motion: 'fly' },
  gang_be_towel: { rig: 'be_towel', motion: 'fly' },
  gang_be_pelican: { rig: 'be_pelican', motion: 'fly' },
  gang_be_board: { rig: 'be_board', motion: 'ground' },
  gang_be_chair: { rig: 'be_chair', motion: 'ground' },
  gang_be_jelly: { rig: 'be_jelly', motion: 'fly' },
  gang_be_hermit: { rig: 'be_hermit', motion: 'ground' },
  gang_be_castle: { rig: 'be_castle', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour (wet sand goes dark). */
export const BEACH_RIG_KINDS: Readonly<Record<BeachRigId, CreatureKind>> = {
  be_ball: kind(1.9, 0.5, 0.25, [0.9, 1, 1.3]),
  be_cone: kind(1.8, 0.5, 0.25, [0.92, 1, 1.35]),
  be_brolly: kind(1.2, 0.5, 0.25, [0.88, 0.96, 1.3]),
  be_towel: kind(1.5, 0.55, 0.25, [0.88, 0.96, 1.3]),
  be_pelican: kind(2.1, 0.8, 0.4, [0.85, 0.95, 1.3]),
  be_board: kind(1.9, 0.6, 0.3, [0.9, 1, 1.3]),
  be_chair: kind(1.4, 0.55, 0.25, [0.88, 0.96, 1.25]),
  be_jelly: kind(1.1, 0.5, 0.2, [0.92, 1, 1.35]),
  be_hermit: kind(1.5, 0.6, 0.3, [0.85, 0.95, 1.25]),
  be_castle: kind(0.9, 0.5, 0.2, [0.72, 0.72, 0.9]),
};

/** The ones whose stride is a leap. */
export const BEACH_HOPPERS: readonly BeachRigId[] = ['be_ball', 'be_cone'];
