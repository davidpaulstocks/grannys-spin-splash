/** The Castle gang's skeletons (docs/WORLD_CASTLE_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/castle.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const CASTLE_RIG_IDS = [
  'cs_helm',
  'cs_goblet',
  'cs_candle',
  'cs_book',
  'cs_raven',
  'cs_mouse',
  'cs_jester',
  'cs_dragon',
  'cs_gargoyle',
  'cs_gate',
] as const;
export type CastleRigId = (typeof CASTLE_RIG_IDS)[number];

export const CASTLE_RIG_OF_GANG = {
  gang_cs_helm: { rig: 'cs_helm', motion: 'ground' },
  gang_cs_goblet: { rig: 'cs_goblet', motion: 'ground' },
  gang_cs_candle: { rig: 'cs_candle', motion: 'ground' },
  gang_cs_book: { rig: 'cs_book', motion: 'fly' },
  gang_cs_raven: { rig: 'cs_raven', motion: 'fly' },
  gang_cs_mouse: { rig: 'cs_mouse', motion: 'ground' },
  gang_cs_jester: { rig: 'cs_jester', motion: 'ground' },
  gang_cs_dragon: { rig: 'cs_dragon', motion: 'fly' },
  gang_cs_gargoyle: { rig: 'cs_gargoyle', motion: 'ground' },
  gang_cs_gate: { rig: 'cs_gate', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour (stone and cloth go dark, metal shines). */
export const CASTLE_RIG_KINDS: Readonly<Record<CastleRigId, CreatureKind>> = {
  cs_helm: kind(1.9, 0.5, 0.25, [0.95, 1.02, 1.35]),
  cs_goblet: kind(1.8, 0.5, 0.25, [0.95, 1, 1.3]),
  cs_candle: kind(1.6, 0.5, 0.25, [0.9, 0.96, 1.25]),
  cs_book: kind(1.5, 0.5, 0.25, [0.86, 0.94, 1.25]),
  cs_raven: kind(2.1, 0.8, 0.4, [0.85, 0.95, 1.35]),
  cs_mouse: kind(2.2, 0.8, 0.45, [0.92, 1, 1.3]),
  cs_jester: kind(1.6, 0.55, 0.25, [0.88, 0.96, 1.25]),
  cs_dragon: kind(1.5, 0.65, 0.35, [0.88, 1, 1.3]),
  cs_gargoyle: kind(1.3, 0.55, 0.25, [0.74, 0.78, 1]),
  cs_gate: kind(0.9, 0.5, 0.2, [0.76, 0.8, 1]),
};

/** The ones whose stride is a leap. */
export const CASTLE_HOPPERS: readonly CastleRigId[] = ['cs_helm', 'cs_goblet', 'cs_candle'];
