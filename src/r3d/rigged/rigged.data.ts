/** Every number of the skinned creatures (docs/STRATEGY_VILLAINS_2026-12-29.md, the prototype gate): who is rigged, how many bodies may be at once, and how the clips are chosen. */

import type { CreatureId } from '../creatures/cast.data';
import type { OfficeRigId } from '../worlds/office/office.rigs.data';
import type { BowlRig } from '../worlds/bowling/bowlingRigs.data';
import type { DiscoRig } from './rigs.disco.data';
import type { CarRigId } from '../worlds/car/car.rigs.data';
import type { DesertRigId } from '../worlds/desert/desert.rigs.data';
import type { JungleRigId } from '../worlds/jungle/jungle.rigs.data';
import type { SaloonRigId } from '../worlds/saloon/saloon.rigs.data';
import type { DinoRigId } from '../worlds/dino/dino.rigs.data';
import type { BeachRigId } from '../worlds/beach/beach.rigs.data';
import type { SpeedboatRigId } from '../worlds/speedboat/speedboat.rigs.data';
import type { SeaRigId } from '../worlds/sea/sea.rigs.data';
import type { CastleRigId } from '../worlds/castle/castle.rigs.data';
import type { HauntedRigId } from '../worlds/haunted/haunted.rigs.data';
import type { SpaceRigId } from '../worlds/space/space.rigs.data';
import type { ShipRigId } from '../worlds/ship/ship.rigs.data';
import type { MountainsRigId } from '../worlds/mountains/mountains.rigs.data';
import type { AntarcticaRigId } from '../worlds/antarctica/antarctica.rigs.data';
import type { StadiumRig } from '../worlds/stadium/stadiumRigs.data';
import type { CricketRig } from '../worlds/cricket/cricketRigs.data';
import type { TrainRigId } from '../worlds/train/train.rigs.data';

/** The kill switch. False: every creature is the instanced model it was. `?rigged=0` in a test-link build does the same. */
export const RIGGED_ON = true;
export const RIGGED_PARAM = 'rigged';

/** The most skinned bodies at once (each is a skeleton and two draws: three.js cannot instance a skinned mesh): the biggest on the wall. The rest of a crowd play the same clips baked into a bone texture (`rigged/baked/`), instanced. */
export const RIGGED_CAP = 3;
/** On a handheld (`LOW_POWER`): no skeleton bodies at all; every rigged creature is baked instead (one instanced draw a rig, no skeleton to run), so it is lighter than the three skinned crows it had. */
export const RIGGED_CAP_LOW = 0;

export type RigId =
  | 'crowling'
  | 'magpie'
  | 'pip'
  | 'slug'
  | 'snail'
  | 'mole'
  | 'rat'
  | 'wasp'
  | 'gnome_rig'
  | 'sergeant'
  | 'chef_rig'
  | 'rivet_rig'
  | 'jack_rig'
  | 'grimm_rig'
  | 'shred_rig'
  | 'gutter_rig'
  | OfficeRigId
  | BowlRig
  | 'glitter_rig'
  | DiscoRig
  | 'referee_rig'
  | StadiumRig
  | 'howzat_rig'
  | CricketRig
  | 'rev_rig'
  | CarRigId
  | 'cinder_rig'
  | TrainRigId
  | 'sultan_rig'
  | DesertRigId
  | 'bart_rig'
  | SaloonRigId
  | 'grumbo_rig'
  | JungleRigId
  | 'rumble_rig'
  | DinoRigId
  | 'fin_rig'
  | BeachRigId
  | 'mine_rig'
  | SpeedboatRigId
  | 'gloom_rig'
  | SeaRigId
  | 'clank_rig'
  | CastleRigId
  | 'boohoo_rig'
  | HauntedRigId
  | 'cutlass_rig'
  | ShipRigId
  | 'fang_rig'
  | AntarcticaRigId
  | 'zorp_rig'
  | SpaceRigId
  | 'grizzle_rig'
  | MountainsRigId;

/** Every rig file in `public/r3d/creatures/` that is not a static model (tools/r3d/rig/<id>.py; the rest of the table is `rigArt.data.ts`): the Garden's, the villains', and those of each place whose pack is in (`addRigs`). */
export const RIG_IDS: readonly RigId[] = [
  'crowling',
  'magpie',
  'pip',
  'slug',
  'snail',
  'mole',
  'rat',
  'wasp',
  'gnome_rig',
  'sergeant',
  'chef_rig',
  'rivet_rig',
  'jack_rig',
  'grimm_rig',
  'shred_rig',
  'gutter_rig',
  'glitter_rig',
  'referee_rig',
  'howzat_rig',
  'rev_rig',
  'cinder_rig',
  'bart_rig',
  'sultan_rig',
  'grumbo_rig',
  'rumble_rig',
  'fin_rig',
  'mine_rig',
  'gloom_rig',
  'clank_rig',
  'boohoo_rig',
  'cutlass_rig',
  'fang_rig',
  'zorp_rig',
  'grizzle_rig',
];
export type RigMotion = 'fly' | 'ground';

/** Which rig stands in for which creature's model, and how that creature moves when its own way says nothing. */
export const RIGGED_KINDS: Partial<Readonly<Record<CreatureId, { rig: RigId; motion: RigMotion }>>> = {
  crow_dive: { rig: 'crowling', motion: 'fly' },
  crow_cage: { rig: 'crowling', motion: 'fly' },
  chef: { rig: 'chef_rig', motion: 'ground' },
  rivet: { rig: 'rivet_rig', motion: 'ground' },
};

export const RIG_PATH = (id: RigId): string => `r3d/creatures/${id}.glb`;

export type ClipName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'fly'
  | 'hit'
  | 'dizzy'
  | 'defeat'
  | 'attack'
  | 'pop'
  // A villain's own (`rigged/boss/`).
  | 'wind'
  | 'throw'
  | 'gloat';
/** Clips that play once and hold their last pose (`defeat`), or play once and give way (`hit`, `attack`, `pop`, a villain's `wind` and `throw`). */
export const ONCE: readonly ClipName[] = ['hit', 'defeat', 'attack', 'pop', 'wind', 'throw'];

export const CLIPS = {
  /** A fresh hit: squash above this starts the hit clip; below the re-arm mark it may start again. */
  hitOn: 0.7,
  hitRearm: 0.2,
  /** Seconds a hit or an attack holds the body before it goes back to moving. */
  hitS: 0.46,
  attackS: 0.8,
  /** A wounded body that has taken a hit reels for this long (the dizzy clip), and a ground body breaks into its run above this speed (px/s). */
  dizzyS: 1.3,
  runAt: 300,
  /** The pop-up of a body that comes out of the ground. */
  popS: 0.62,
  /** Under this speed (px/s) it stands; the walk's stride is this fast at rate 1, and its rate stays within these bounds. */
  still: 14,
  stridePx: 110,
  rateMin: 0.6,
  rateMax: 2.2,
  /** Seconds of crossfade between two clips. */
  fade: 0.14,
  /** Its yaw is turned this much further than a model's own (a hopping body shows its side), up to this many radians. */
  turnBoost: 1.45,
  maxYaw: 1.3,
} as const;
