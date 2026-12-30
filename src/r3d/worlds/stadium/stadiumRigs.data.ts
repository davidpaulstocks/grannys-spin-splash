/** The Football Stadium's skeletons: who wears which, and how each stands on the stage (`tools/r3d/rig/st_*.py`, `referee_rig.py`; docs/WORLD_STADIUM_2026-12-30.md). */

import type { CreatureKind } from '../../creatures/cast.data';

export type StadiumRig =
  | 'st_ball'
  | 'st_fox'
  | 'st_scarf'
  | 'st_flag'
  | 'st_boot'
  | 'st_tout'
  | 'st_whistle'
  | 'st_drum'
  | 'st_keeper'
  | 'st_hand';

/** By the gang member's id (`src/scenes/carnival/worlds/stadium.gang.ts`). */
export const STADIUM_RIG_OF_GANG: Readonly<
  Record<string, { readonly rig: StadiumRig; readonly motion: 'fly' | 'ground' }>
> = {
  gang_st_ball: { rig: 'st_ball', motion: 'ground' },
  gang_st_fox: { rig: 'st_fox', motion: 'ground' },
  gang_st_scarf: { rig: 'st_scarf', motion: 'fly' },
  gang_st_flag: { rig: 'st_flag', motion: 'ground' },
  gang_st_boot: { rig: 'st_boot', motion: 'ground' },
  gang_st_tout: { rig: 'st_tout', motion: 'ground' },
  gang_st_whistle: { rig: 'st_whistle', motion: 'fly' },
  gang_st_drum: { rig: 'st_drum', motion: 'ground' },
  gang_st_keeper: { rig: 'st_keeper', motion: 'ground' },
  gang_st_hand: { rig: 'st_hand', motion: 'fly' },
};

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** The scarf, the flag, the whistle and the hand have their faces on one side, so they turn least. */
export const STADIUM_RIG_KINDS: Readonly<Record<StadiumRig, CreatureKind>> = {
  st_ball: kind(1.8, 0.45, 0.25, [0.9, 1, 1.3]),
  st_fox: kind(2, 0.8, 0.3, [0.9, 1, 1.4]),
  st_scarf: kind(2.2, 0.5, 0.2, [0.9, 1, 1.3]),
  st_flag: kind(1.6, 0.45, 0.2, [0.9, 1, 1.2]),
  st_boot: kind(2.2, 0.75, 0.3, [0.95, 1, 1.3]),
  st_tout: kind(2, 0.75, 0.3, [0.9, 1, 1.4]),
  st_whistle: kind(5, 0.35, 0.2, [0.9, 1, 1.2]),
  st_drum: kind(1.4, 0.55, 0.25, [0.9, 1, 1.2]),
  st_keeper: kind(1.6, 0.5, 0.2, [0.9, 1, 1.3]),
  st_hand: kind(0.9, 0.4, 0.2, [0.9, 1, 1.3]),
};

/** Those whose stride is a leap. */
export const STADIUM_HOPPERS: readonly StadiumRig[] = ['st_ball', 'st_flag'];
