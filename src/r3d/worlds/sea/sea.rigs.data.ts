/** The gang Under the Sea, their skeletons (docs/WORLD_SEA_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/sea.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const SEA_RIG_IDS = [
  'se_urchin',
  'se_star',
  'se_jelly',
  'se_clown',
  'se_octo',
  'se_sword',
  'se_puffer',
  'se_horse',
  'se_turtle',
  'se_clam',
] as const;
export type SeaRigId = (typeof SEA_RIG_IDS)[number];

export const SEA_RIG_OF_GANG = {
  gang_se_urchin: { rig: 'se_urchin', motion: 'ground' },
  gang_se_star: { rig: 'se_star', motion: 'ground' },
  gang_se_jelly: { rig: 'se_jelly', motion: 'fly' },
  gang_se_clown: { rig: 'se_clown', motion: 'fly' },
  gang_se_octo: { rig: 'se_octo', motion: 'fly' },
  gang_se_sword: { rig: 'se_sword', motion: 'fly' },
  gang_se_puffer: { rig: 'se_puffer', motion: 'fly' },
  gang_se_horse: { rig: 'se_horse', motion: 'fly' },
  gang_se_turtle: { rig: 'se_turtle', motion: 'ground' },
  gang_se_clam: { rig: 'se_clam', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Strokes a second, how far it turns with its way, how far it stands turned (the long fishes well round, so that their length shows), and what a splash does to its colour. */
export const SEA_RIG_KINDS: Readonly<Record<SeaRigId, CreatureKind>> = {
  se_urchin: kind(1.9, 0.5, 0.2, [0.9, 1, 1.3]),
  se_star: kind(1.7, 0.45, 0.2, [0.92, 1, 1.3]),
  se_jelly: kind(1.1, 0.4, 0.15, [0.92, 1, 1.35]),
  se_clown: kind(2, 0.9, 0.5, [0.9, 1, 1.3]),
  se_octo: kind(1.5, 0.5, 0.2, [0.95, 1.05, 1.3]),
  se_sword: kind(2.1, 1.0, 0.75, [0.9, 1, 1.3]),
  se_puffer: kind(1.2, 0.5, 0.25, [0.92, 1, 1.3]),
  se_horse: kind(1.3, 0.7, 0.35, [0.92, 1, 1.3]),
  se_turtle: kind(1.2, 0.6, 0.3, [0.88, 0.98, 1.28]),
  se_clam: kind(0.9, 0.4, 0.12, [0.92, 1, 1.3]),
};

/** The ones whose stride is a leap. */
export const SEA_HOPPERS: readonly SeaRigId[] = ['se_urchin', 'se_star'];
