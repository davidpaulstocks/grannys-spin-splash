/** The Kitchen's modelled cast (docs/WORLD_KITCHEN_2026-12-30.md): ten models of Chef Chop-Chop's crew, drawn by `tools/r3d/models/c_<id>.py`. One row each, by picture id; joined into `CREATURES` in `cast.data.ts`. */

import type { CreatureKind } from './cast.data';

const swing = (axis: 'x' | 'y' | 'z', v: number): { axis: 'x' | 'y' | 'z'; swing: number } => ({
  axis,
  swing: v,
});

export const KITCHEN_CREATURES = {
  grumpy_pot: {
    look: 'plain',
    hz: 1.5,
    turn: 0.5,
    rest: 0.3,
    limbs: {
      arm_l: swing('z', -0.4),
      arm_r: swing('z', 0.4),
      leg_l: swing('x', 0.6),
      leg_r: swing('x', -0.6),
    },
    wet: [0.95, 1, 1.2],
  },
  rubber_chicken: {
    look: 'rubber',
    hz: 2.4,
    turn: 0.85,
    rest: 0.5,
    limbs: {
      wing_l: swing('z', -0.6),
      wing_r: swing('z', 0.6),
      leg_l: swing('x', 0.4),
      leg_r: swing('x', -0.4),
    },
    wet: [1, 1, 1.4],
    dye: 0.35,
  },
  chatter_teeth: {
    look: 'plain',
    hz: 4.5,
    turn: 0.5,
    rest: 0.3,
    limbs: { jaw: swing('x', 0.5), leg_l: swing('x', 0.5), leg_r: swing('x', -0.5) },
    wet: [1, 1, 1.15],
  },
  tea_tray_saucer: {
    look: 'metal',
    hz: 1.2,
    turn: 0.6,
    rest: 0.3,
    limbs: {},
    wet: [0.9, 1, 1.2],
    idle: { nod: 0.05, sway: 0.08, rise: 0.03 },
  },
  plug_imp: {
    look: 'plain',
    hz: 2,
    turn: 0.55,
    rest: 0.3,
    limbs: {
      arm_l: swing('z', -0.3),
      arm_r: swing('z', 0.15),
      tail: swing('z', 0.5),
      leg_l: swing('x', 0.6),
      leg_r: swing('x', -0.6),
    },
    wet: [1, 1, 1.2],
  },
  robot_vacuum: {
    look: 'plain',
    hz: 3,
    turn: 0.4,
    rest: 0.25,
    limbs: { brush_l: swing('y', 0.6), brush_r: swing('y', -0.6) },
    wet: [0.9, 1, 1.2],
  },
  penny_pincher: {
    look: 'leather',
    hz: 3.2,
    turn: 0.6,
    rest: 0.3,
    limbs: {
      claw_l: swing('z', -0.3),
      claw_r: swing('z', 0.3),
      leg_l0: swing('z', 0.35),
      leg_l1: swing('z', -0.35),
      leg_l2: swing('z', 0.35),
      leg_r0: swing('z', -0.35),
      leg_r1: swing('z', 0.35),
      leg_r2: swing('z', -0.35),
    },
    wet: [1, 0.95, 1.1],
  },
  sponge_knight: {
    look: 'plain',
    hz: 1.5,
    turn: 0.5,
    rest: 0.3,
    limbs: {
      arm_l: swing('z', -0.3),
      arm_r: swing('z', 0.3),
      leg_l: swing('x', 0.5),
      leg_r: swing('x', -0.5),
    },
    wet: [0.85, 0.95, 1.25],
  },
  tumble_dryer: {
    look: 'plain',
    hz: 1,
    turn: 0.4,
    rest: 0.28,
    limbs: {
      hose_l: swing('z', -0.3),
      hose_r: swing('z', 0.3),
      leg_l: swing('x', 0.3),
      leg_r: swing('x', -0.3),
    },
    wet: [0.95, 1, 1.15],
    ink: 1.15,
  },
  mop: {
    look: 'plain',
    hz: 1.4,
    turn: 0.4,
    rest: 0.3,
    limbs: {
      arm_l: swing('z', -0.35),
      arm_r: swing('z', 0.35),
      strand_l: swing('z', -0.25),
      strand_r: swing('z', 0.25),
    },
    wet: [0.9, 1, 1.2],
  },
} satisfies Readonly<Record<string, CreatureKind>>;
