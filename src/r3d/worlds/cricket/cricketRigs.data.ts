/** The Cricket Pitch's skeletons: who wears which, and how each stands on the stage (`tools/r3d/rig/cr_*.py`, `howzat_rig.py`; docs/WORLD_CRICKET_2026-12-30.md). */

import type { CreatureKind } from '../../creatures/cast.data';

export type CricketRig =
  | 'cr_ball'
  | 'cr_stumps'
  | 'cr_scone'
  | 'cr_gull'
  | 'cr_coat'
  | 'cr_glove'
  | 'cr_urn'
  | 'cr_bat'
  | 'cr_roller'
  | 'cr_duck';

/** By the gang member's id (`src/scenes/carnival/worlds/cricket.gang.ts`). */
export const CRICKET_RIG_OF_GANG: Readonly<
  Record<string, { readonly rig: CricketRig; readonly motion: 'fly' | 'ground' }>
> = {
  gang_cr_ball: { rig: 'cr_ball', motion: 'ground' },
  gang_cr_stumps: { rig: 'cr_stumps', motion: 'ground' },
  gang_cr_scone: { rig: 'cr_scone', motion: 'ground' },
  gang_cr_gull: { rig: 'cr_gull', motion: 'fly' },
  gang_cr_coat: { rig: 'cr_coat', motion: 'fly' },
  gang_cr_glove: { rig: 'cr_glove', motion: 'ground' },
  gang_cr_urn: { rig: 'cr_urn', motion: 'ground' },
  gang_cr_bat: { rig: 'cr_bat', motion: 'ground' },
  gang_cr_roller: { rig: 'cr_roller', motion: 'ground' },
  gang_cr_duck: { rig: 'cr_duck', motion: 'ground' },
};

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** The bat, the stumps and the coat have their faces on one side, so they turn least. */
export const CRICKET_RIG_KINDS: Readonly<Record<CricketRig, CreatureKind>> = {
  cr_ball: kind(1.8, 0.45, 0.25, [0.9, 1, 1.3]),
  cr_stumps: kind(2, 0.45, 0.2, [0.9, 1, 1.2]),
  cr_scone: kind(1.7, 0.6, 0.25, [0.9, 1, 1.2]),
  cr_gull: kind(2.6, 0.7, 0.3, [0.9, 1, 1.4]),
  cr_coat: kind(1.4, 0.4, 0.2, [0.9, 1, 1.3]),
  cr_glove: kind(2.4, 0.6, 0.25, [0.9, 1, 1.3]),
  cr_urn: kind(1.5, 0.55, 0.25, [0.95, 1, 1.4]),
  cr_bat: kind(1.8, 0.45, 0.2, [0.9, 1, 1.2]),
  cr_roller: kind(1.3, 0.5, 0.25, [0.95, 1, 1.3]),
  cr_duck: kind(1.6, 0.6, 0.25, [0.9, 1, 1.4]),
};

/** Those whose stride is a leap. */
export const CRICKET_HOPPERS: readonly CricketRig[] = ['cr_ball', 'cr_scone'];
