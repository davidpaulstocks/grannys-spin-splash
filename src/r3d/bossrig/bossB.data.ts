/** Jack Snap (Toy Shop) and Ringmaster Grimm (Funfair) as modelled, rigged bodies: every number (docs/BOSS3D_B_2026-12-30.md). */

import type { CreatureKind } from '../creatures/cast.data';

/** The kill switch: false and both villains are the painted pictures they were. `?boss3d=0` or `?boss3dB=0` in a test-link build does the same. */
export const BOSS3D_B_ON = true;
export const BOSS3D_B_PARAMS = ['boss3d', 'boss3dB'] as const;

export type BossRigB = 'jack_rig' | 'grimm_rig' | 'shred_rig' | 'gutter_rig' | 'glitter_rig' | 'referee_rig' | 'howzat_rig' | 'rev_rig' | 'cinder_rig' | 'bart_rig' | 'sultan_rig' | 'grumbo_rig' | 'rumble_rig' | 'fin_rig' | 'gloom_rig' | 'mine_rig' | 'clank_rig' | 'cutlass_rig' | 'fang_rig' | 'zorp_rig' | 'grizzle_rig' | 'boohoo_rig';

/** Which rig stands in for whose pictures: the first word of the picture's id (`visitor_jack_windup`). */
export const BOSS_RIG_B: Readonly<Record<string, BossRigB>> = {
  jack: 'jack_rig',
  grimm: 'grimm_rig',
  shred: 'shred_rig',
  gutter: 'gutter_rig',
  glitter: 'glitter_rig',
  referee: 'referee_rig',
  howzat: 'howzat_rig',
  rev: 'rev_rig',
  cinder: 'cinder_rig',
  bart: 'bart_rig',
  sultan: 'sultan_rig',
  grumbo: 'grumbo_rig',
  rumble: 'rumble_rig',
  baronfin: 'fin_rig',
  madmine: 'mine_rig',
  gloom: 'gloom_rig',
  fang: 'fang_rig',
  clank: 'clank_rig',
  boohoo: 'boohoo_rig',
  cutlass: 'cutlass_rig',
  zorp: 'zorp_rig',
  grizzle: 'grizzle_rig',
};

/** How a villain stands on the stage: he hardly turns, so his face, his weak point and his throwing hand stay where the fight has them. */
const villain = (ink: number): CreatureKind => ({
  look: 'plain',
  hz: 0.8,
  turn: 0.35,
  rest: 0.14,
  limbs: {},
  wet: [0.9, 1, 1.3],
  dye: 0.45,
  ink,
  idle: { nod: 0.02, sway: 0.03, rise: 0.008 },
  jolt: { roll: 0.1, hz: 5.5 },
});
export const BOSS_KINDS_B: Readonly<Record<BossRigB, CreatureKind>> = {
  jack_rig: villain(1.4),
  grimm_rig: villain(1.3),
  shred_rig: villain(1.3),
  gutter_rig: villain(1.3),
  glitter_rig: villain(1.4),
  referee_rig: villain(1.3),
  howzat_rig: villain(1.3),
  rev_rig: villain(1.3),
  cinder_rig: villain(1.3),
  bart_rig: villain(1.3),
  sultan_rig: villain(1.3),
  grumbo_rig: villain(1.3),
  rumble_rig: villain(1.3),
  fin_rig: villain(1.3),
  mine_rig: villain(1.3),
  gloom_rig: villain(1.3),
  fang_rig: villain(1.3),
  clank_rig: villain(1.3),
  boohoo_rig: villain(1.3),
  cutlass_rig: villain(1.3),
  zorp_rig: villain(1.3),
  grizzle_rig: villain(1.3),
};

export const BOSS_CLIP = {
  /** Seconds a hit and a throw hold him before the next thing. */
  hitS: 0.46,
  throwS: 0.58,
  /** The furthest he turns, radians, and the share of it he keeps while he winds up and throws. */
  maxYaw: 0.5,
  facing: 0.3,
  /** Pictures of him nearer the eye than this (the cold open's) are drawn over the stage, so they are not stood on it. */
  stageDepth: 31,
} as const;
