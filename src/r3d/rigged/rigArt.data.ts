/**
 * Who wears which skeleton (docs/GARDEN_RIGALL_2026-12-30.md): the Garden's gang by its member id, and the two
 * crows by the picture they come as. Every number of how a body is thrown about is in `DRAMA`.
 */

import { BOSS_CREATURES } from '../creatures/cast.bossa.data';
import type { CreatureKind } from '../creatures/cast.data';
import { BOSS_KINDS_B } from '../bossrig/bossB.data';
import { BOWL_RIG_KINDS, BOWL_RIG_OF_GANG } from '../worlds/bowling/bowlingRigs.data';
import { STADIUM_HOPPERS, STADIUM_RIG_KINDS, STADIUM_RIG_OF_GANG } from '../worlds/stadium/stadiumRigs.data';
import type { RigId, RigMotion } from './rigged.data';
import { OFFICE_HOPPERS, OFFICE_RIG_KINDS, OFFICE_RIG_OF_GANG } from '../worlds/office/office.rigs.data';
import { DISCO_RIG_KINDS, DISCO_RIG_OF } from './rigs.disco.data';

/** The kill switch of the whole gang's skeletons (`?rigall=0` in a test-link build leaves only the crows as they were). */
export const RIGALL_ON = true;
export const RIGALL_PARAM = 'rigall';

export interface RigSpec {
  readonly rig: RigId;
  readonly motion: RigMotion;
}

/** By the gang member's id (`gang/gang.data.ts`): the body it wears, whatever picture it is dressed in. */
export const RIG_OF_GANG: Readonly<Record<string, RigSpec>> = {
  gang_crowling: { rig: 'crowling', motion: 'fly' },
  gang_pip: { rig: 'pip', motion: 'ground' },
  gang_slug: { rig: 'slug', motion: 'ground' },
  gang_mole: { rig: 'mole', motion: 'ground' },
  gang_rat: { rig: 'rat', motion: 'ground' },
  gang_magpie: { rig: 'magpie', motion: 'fly' },
  gang_wasp: { rig: 'wasp', motion: 'fly' },
  gang_gnome: { rig: 'gnome_rig', motion: 'ground' },
  gang_snail: { rig: 'snail', motion: 'ground' },
  gang_sergeant: { rig: 'sergeant', motion: 'ground' },
  ...OFFICE_RIG_OF_GANG,
  ...BOWL_RIG_OF_GANG,
  ...DISCO_RIG_OF,
  ...STADIUM_RIG_OF_GANG,
};

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** What the stage reads of a body that has a rig and no model of its own: how it turns and what a splash does to its colour. */
export const RIG_KINDS: Readonly<Record<RigId, CreatureKind>> = {
  crowling: kind(2.6, 0.8, 0.4, [0.8, 0.9, 1.2]),
  magpie: kind(2.6, 0.8, 0.4, [0.8, 0.9, 1.2]),
  pip: kind(1.7, 0.7, 0.3, [1, 1.1, 1.5]),
  slug: kind(1.2, 0.8, 0.3, [0.9, 1, 1.4]),
  snail: kind(1, 0.8, 0.3, [0.9, 1, 1.4]),
  mole: kind(1.6, 0.7, 0.3, [1, 1, 1.4]),
  rat: kind(2, 0.8, 0.3, [1, 1, 1.4]),
  wasp: kind(6, 0.75, 0.4, [0.9, 1, 1.3]),
  gnome_rig: kind(1.2, 0.7, 0.3, [0.9, 1, 1.3]),
  sergeant: kind(0.9, 0.6, 0.3, [0.9, 1, 1.3]),
  ...DISCO_RIG_KINDS,
  chef_rig: BOSS_CREATURES.chef,
  rivet_rig: BOSS_CREATURES.rivet,
  ...BOSS_KINDS_B,
  ...OFFICE_RIG_KINDS,
  ...BOWL_RIG_KINDS,
  ...STADIUM_RIG_KINDS,
};

/** The ones that hop: their stride is a leap, so they squash on landing and stretch in the air. */
export const HOPPERS: readonly RigId[] = ['pip', 'd_lava', ...OFFICE_HOPPERS, ...STADIUM_HOPPERS];

/** How the gang is thrown about on the stage. Angles are radians, rates radians a second. */
export const DRAMA = {
  /** Comes in out of the depth: scale and the share of its yaw it keeps, over this many seconds, with a little overshoot. */
  arrive: { s: 0.55, from: 0.35, overshoot: 1.5 },
  /** A turn: the lean into it (roll per radian still to turn), the dip of the nose and the squat before it comes round. */
  turn: { bank: 1.5, bankMax: 0.62, dip: 0.2, squat: 0.14 },
  /** Winding up a throw: round to face the camera at this rate, and swell toward it (a share of its size), nodding in. */
  attack: { faceRate: 9, swell: 0.22, lean: 0.34 },
  /** A hit that does not send it flying: the pop toward the eye and the rock of its body. */
  hit: { swell: 0.18, rock: 0.5 },
  /** A hop's squash and stretch: shares of its size at the lowest and highest point. */
  hop: { squash: 0.2, stretch: 0.14 },
  /** Sent flying: whole turns a second about each axis (head over heels, round, and rolling), and how it grows as it comes at the eye. */
  tumble: { pitch: 1.6, yaw: 1.1, roll: 0.9, grow: 0.55 },
  /** A creature that is wounded and not moving sways like this (radians, hertz). */
  dizzy: { sway: 0.22, hz: 2.6 },
} as const;
