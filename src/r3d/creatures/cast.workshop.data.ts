/** The Workshop's own modelled cast (one row each; `plug_imp`, `chatter_teeth` and the others it shares with the Kitchen and the Toy Shop are drawn from the Kitchen's and Toy Shop's models: one model a picture). */

import type { CreatureKind } from './cast.data';

export const WORKSHOP_CREATURES = {
  peg_crab: {
    look: 'plain',
    hz: 2.2,
    turn: 0.55,
    rest: 0.3,
    limbs: { claw_l: { axis: 'z', swing: 0.4 }, claw_r: { axis: 'z', swing: -0.4 } },
    wet: [1, 1, 1.15],
  },

  robot: {
    look: 'plain',
    hz: 1.2,
    turn: 0.45,
    rest: 0.25,
    limbs: { arm_l: { axis: 'z', swing: 0.3 }, arm_r: { axis: 'z', swing: -0.3 } },
    wet: [0.9, 1, 1.25],
  },

  hairdryer_hornet: {
    look: 'plain',
    hz: 9,
    turn: 0.8,
    rest: 0.45,
    limbs: { wing_l: { axis: 'z', swing: -0.5 }, wing_r: { axis: 'z', swing: 0.5 } },
    wet: [0.95, 0.95, 1.2],
  },

  singer_workshop: {
    look: 'plain',
    hz: 1.1,
    turn: 0.35,
    rest: 0.26,
    limbs: { guitar: { axis: 'z', swing: 0.07 } },
    wet: [1, 1, 1],
    poses: { ok: {}, sad: { pitch: 0.1, quick: 0.45 } },
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
