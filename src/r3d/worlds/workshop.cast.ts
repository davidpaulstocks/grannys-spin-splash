/** The Workshop's modelled cast: its gang and its singer (a row each; the Garden's are in `creatures/cast.data.ts`). */

import type { CreatureKind } from '../creatures/cast.data';

export const WORKSHOP_CREATURES = {
  // The Workshop's gang (`scenes/carnival/worlds/workshop.gang.ts`); each is fetched only where it stands (`worlds/creaturePlaces.ts`).
  plug_imp: {
    look: 'plain',
    hz: 1.6,
    turn: 0.55,
    rest: 0.3,
    limbs: { arm_l: { axis: 'z', swing: -0.5 }, arm_r: { axis: 'z', swing: 0.3 } },
    wet: [1, 1, 1.1],
  },
  windup_mouse: {
    look: 'fur',
    hz: 2.6,
    turn: 0.75,
    rest: 0.4,
    limbs: { key: { axis: 'x', swing: 1.1 } },
    wet: [0.9, 0.95, 1.2],
  },
  chatter_teeth: {
    look: 'plain',
    hz: 3,
    turn: 0.5,
    rest: 0.25,
    limbs: { jaw: { axis: 'x', swing: 0.3 }, key: { axis: 'x', swing: 1.2 } },
    wet: [1, 1, 1.1],
  },
  peg_crab: {
    look: 'plain',
    hz: 2.2,
    turn: 0.55,
    rest: 0.3,
    limbs: { claw_l: { axis: 'z', swing: 0.4 }, claw_r: { axis: 'z', swing: -0.4 } },
    wet: [1, 1, 1.15],
  },
  robot_vacuum: { look: 'plain', hz: 0.9, turn: 0.4, rest: 0.25, limbs: {}, wet: [1, 1, 1.2] },
  robot: {
    look: 'plain',
    hz: 1.2,
    turn: 0.45,
    rest: 0.25,
    limbs: { arm_l: { axis: 'z', swing: 0.3 }, arm_r: { axis: 'z', swing: -0.3 } },
    wet: [0.9, 1, 1.25],
  },
  penny_pincher: {
    look: 'leather',
    hz: 1.9,
    turn: 0.6,
    rest: 0.3,
    limbs: { arm_l: { axis: 'z', swing: 0.25 }, arm_r: { axis: 'z', swing: -0.25 } },
    wet: [1, 1, 1.1],
  },
  sponge_knight: {
    look: 'plain',
    hz: 1.2,
    turn: 0.5,
    rest: 0.3,
    limbs: {
      arm_l: { axis: 'z', swing: 0.2 },
      arm_r: { axis: 'z', swing: -0.4 },
      leg_l: { axis: 'x', swing: 0.4 },
      leg_r: { axis: 'x', swing: -0.4 },
    },
    wet: [1, 1, 1.15],
  },
  tumble_dryer: {
    look: 'plain',
    hz: 0.7,
    turn: 0.25,
    rest: 0.2,
    limbs: { arm_l: { axis: 'z', swing: 0.2 }, arm_r: { axis: 'z', swing: -0.2 } },
    wet: [1, 1, 1.1],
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
} satisfies Readonly<Record<string, CreatureKind>>;
