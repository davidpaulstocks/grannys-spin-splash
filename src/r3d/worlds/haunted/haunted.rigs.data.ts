/** The Haunted House gang's skeletons (docs/WORLD_HAUNTED_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/haunted.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const HAUNTED_RIG_IDS = ['ha_sheet', 'ha_pump', 'ha_bat', 'ha_spider', 'ha_hand', 'ha_tea', 'ha_cat', 'ha_candle', 'ha_coat', 'ha_house'] as const;
export type HauntedRigId = (typeof HAUNTED_RIG_IDS)[number];

export const HAUNTED_RIG_OF_GANG = {
  gang_ha_sheet: { rig: 'ha_sheet', motion: 'fly' },
  gang_ha_pump: { rig: 'ha_pump', motion: 'ground' },
  gang_ha_bat: { rig: 'ha_bat', motion: 'fly' },
  gang_ha_spider: { rig: 'ha_spider', motion: 'ground' },
  gang_ha_hand: { rig: 'ha_hand', motion: 'ground' },
  gang_ha_tea: { rig: 'ha_tea', motion: 'fly' },
  gang_ha_cat: { rig: 'ha_cat', motion: 'ground' },
  gang_ha_candle: { rig: 'ha_candle', motion: 'ground' },
  gang_ha_coat: { rig: 'ha_coat', motion: 'ground' },
  gang_ha_house: { rig: 'ha_house', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour (cloth and fur go dark, china shines). */
export const HAUNTED_RIG_KINDS: Readonly<Record<HauntedRigId, CreatureKind>> = {
  ha_sheet: kind(1.2, 0.55, 0.25, [0.9, 0.98, 1.3]),
  ha_pump: kind(1.8, 0.5, 0.25, [0.92, 0.98, 1.3]),
  ha_bat: kind(2.2, 0.7, 0.35, [0.85, 0.95, 1.35]),
  ha_spider: kind(2.3, 0.7, 0.35, [0.88, 0.98, 1.3]),
  ha_hand: kind(2.4, 0.7, 0.4, [0.9, 0.98, 1.3]),
  ha_tea: kind(1.4, 0.5, 0.25, [0.95, 1.02, 1.35]),
  ha_cat: kind(2, 0.85, 0.5, [0.85, 0.95, 1.35]),
  ha_candle: kind(1.7, 0.5, 0.25, [0.95, 1, 1.3]),
  ha_coat: kind(1.3, 0.5, 0.25, [0.86, 0.94, 1.25]),
  ha_house: kind(0.9, 0.45, 0.2, [0.82, 0.9, 1.15]),
};

/** The one whose stride is a leap. */
export const HAUNTED_HOPPERS: readonly HauntedRigId[] = ['ha_pump'];
