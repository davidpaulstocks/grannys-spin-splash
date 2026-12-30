/** The Gutter Gang's ten bodies (`tools/r3d/rig/<id>.py` on `bowlkit.py`; docs/WORLD_BOWLING_2026-12-30.md): spread into the rig tables, one line each there. */

import type { CreatureKind } from '../../creatures/cast.data';

export type BowlRig =
  | 'wobble_pin'
  | 'rolly_ball'
  | 'stinky_shoe'
  | 'neon_moth'
  | 'fizz_rocket'
  | 'hustler_hamster'
  | 'grabby_glove'
  | 'triple_pin'
  | 'return_beast'
  | 'king_pin';

type Motion = 'fly' | 'ground';

/** Who wears which, by the gang member's id (`scenes/carnival/worlds/bowling.gang.ts`). */
export const BOWL_RIG_OF_GANG: Readonly<Record<string, { rig: BowlRig; motion: Motion }>> = {
  gang_bw_pin: { rig: 'wobble_pin', motion: 'ground' },
  gang_bw_ball: { rig: 'rolly_ball', motion: 'ground' },
  gang_bw_shoe: { rig: 'stinky_shoe', motion: 'ground' },
  gang_bw_moth: { rig: 'neon_moth', motion: 'fly' },
  gang_bw_soda: { rig: 'fizz_rocket', motion: 'fly' },
  gang_bw_hamster: { rig: 'hustler_hamster', motion: 'ground' },
  gang_bw_glove: { rig: 'grabby_glove', motion: 'ground' },
  gang_bw_rack: { rig: 'triple_pin', motion: 'ground' },
  gang_bw_sweeper: { rig: 'return_beast', motion: 'ground' },
  gang_bw_king: { rig: 'king_pin', motion: 'fly' },
};

const body = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** How each turns, and what a splash does to its colour. */
export const BOWL_RIG_KINDS: Readonly<Record<BowlRig, CreatureKind>> = {
  wobble_pin: body(1.8, 0.7, 0.3, [0.85, 0.95, 1.15]),
  rolly_ball: body(1.8, 0.75, 0.3, [0.9, 1, 1.3]),
  stinky_shoe: body(1.8, 0.9, 0.4, [0.9, 1, 1.3]),
  neon_moth: body(4, 0.6, 0.3, [0.9, 1, 1.3]),
  fizz_rocket: body(2, 0.6, 0.3, [0.9, 1, 1.3]),
  hustler_hamster: body(2, 0.7, 0.3, [0.85, 0.95, 1.3]),
  grabby_glove: body(2, 0.75, 0.3, [0.9, 1, 1.4]),
  triple_pin: body(1.2, 0.5, 0.25, [0.85, 0.95, 1.15]),
  return_beast: body(1.1, 0.6, 0.3, [0.85, 0.95, 1.2]),
  king_pin: body(0.9, 0.5, 0.25, [0.85, 0.95, 1.15]),
};

export const BOWL_RIG_IDS = Object.keys(BOWL_RIG_KINDS) as readonly BowlRig[];
