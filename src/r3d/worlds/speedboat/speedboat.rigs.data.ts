/** The Speedboat gang's skeletons (docs/WORLD_SPEEDBOAT_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/speedboat.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const SPEEDBOAT_RIG_IDS = [
  'sb_can',
  'sb_ring',
  'sb_fish',
  'sb_dolph',
  'sb_corm',
  'sb_jet',
  'sb_buoy',
  'sb_horn',
  'sb_anchor',
  'sb_wave',
] as const;
export type SpeedboatRigId = (typeof SPEEDBOAT_RIG_IDS)[number];

export const SPEEDBOAT_RIG_OF_GANG = {
  gang_sb_can: { rig: 'sb_can', motion: 'ground' },
  gang_sb_ring: { rig: 'sb_ring', motion: 'ground' },
  gang_sb_fish: { rig: 'sb_fish', motion: 'fly' },
  gang_sb_dolph: { rig: 'sb_dolph', motion: 'fly' },
  gang_sb_corm: { rig: 'sb_corm', motion: 'ground' },
  gang_sb_jet: { rig: 'sb_jet', motion: 'ground' },
  gang_sb_buoy: { rig: 'sb_buoy', motion: 'ground' },
  gang_sb_horn: { rig: 'sb_horn', motion: 'ground' },
  gang_sb_anchor: { rig: 'sb_anchor', motion: 'ground' },
  gang_sb_wave: { rig: 'sb_wave', motion: 'ground' },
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
export const SPEEDBOAT_RIG_KINDS: Readonly<Record<SpeedboatRigId, CreatureKind>> = {
  sb_can: kind(1.9, 0.5, 0.25, [0.88, 0.96, 1.3]),
  sb_ring: kind(1.8, 0.45, 0.2, [0.88, 0.96, 1.3]),
  sb_fish: kind(2.1, 0.55, 0.25, [0.9, 1, 1.3]),
  sb_dolph: kind(1.6, 0.5, 0.25, [0.88, 0.96, 1.3]),
  sb_corm: kind(2.2, 0.8, 0.4, [0.82, 0.92, 1.3]),
  sb_jet: kind(2.0, 0.5, 0.3, [0.88, 0.96, 1.3]),
  sb_buoy: kind(1.2, 0.5, 0.2, [0.88, 0.96, 1.3]),
  sb_horn: kind(1.6, 0.5, 0.2, [0.88, 0.96, 1.3]),
  sb_anchor: kind(1.3, 0.45, 0.2, [0.85, 0.95, 1.25]),
  sb_wave: kind(0.9, 0.45, 0.15, [1.05, 1.08, 1.2]),
};

/** The ones whose stride is a leap. */
export const SPEEDBOAT_HOPPERS: readonly SpeedboatRigId[] = ['sb_ring'];
