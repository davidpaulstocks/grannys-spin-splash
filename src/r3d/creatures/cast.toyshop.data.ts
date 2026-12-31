/** The Toy Shop's gang and toys (`tools/r3d/models/c_*.py`). */

import type { CreatureKind } from './cast.data';

export const TOYSHOP_CREATURES = {
  windup_mouse: {
    look: 'plain',
    hz: 2.6,
    turn: 0.7,
    rest: 0.3,
    limbs: { key: { axis: 'z', swing: 0.6 }, tail: { axis: 'y', swing: 0.4 } },
    wet: [0.95, 0.95, 1.2],
  },
  bandit_teddy: {
    look: 'fur',
    hz: 2.2,
    turn: 0.75,
    rest: 0.3,
    limbs: {
      sack: { axis: 'y', swing: 0.12 },
      arm_l: { axis: 'z', swing: -0.3 },
      arm_r: { axis: 'z', swing: 0.3 },
      leg_l: { axis: 'x', swing: 0.6 },
      leg_r: { axis: 'x', swing: -0.6 },
    },
    wet: [0.85, 0.9, 1.2],
  },
  spinning_top: { look: 'wood', hz: 1.2, turn: 0.4, rest: 0.25, limbs: {}, wet: [1, 1, 1.15] },
  block_tower: { look: 'plain', hz: 0.6, turn: 0.35, rest: 0.3, limbs: {}, wet: [1, 1, 1.1] },
  kite: {
    look: 'plain',
    hz: 1.1,
    turn: 0.5,
    rest: 0.3,
    limbs: { tail: { axis: 'y', swing: 0.35 } },
    wet: [0.9, 1, 1.2],
  },
  bm_balloon: { look: 'rubber', hz: 0.5, turn: 0.4, rest: 0.3, limbs: {}, wet: [1, 1, 1] },
} satisfies Readonly<Record<string, CreatureKind>>;
