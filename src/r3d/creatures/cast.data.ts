/** The Garden's modelled cast: what each is made of, how its parts swing and how far it turns. */

import type { Look } from '../paint/paint.data';
import { BOSSLOOK } from './bossLook.data';
import { BOSS_CREATURES } from './cast.bossa.data';
import { KITCHEN_CREATURES } from './cast.kitchen.data';
import { FUNFAIR_CREATURES } from './cast.funfair.data';
import { LOOT_CREATURES } from './cast.loot.data';
import { DESERT_CREATURES } from './cast.desert.data';
import { SALOON_CREATURES } from './cast.saloon.data';
import { JUNGLE_CREATURES } from './cast.jungle.data';
import { DINO_CREATURES } from './cast.dino.data';
import { BEACH_CREATURES } from './cast.beach.data';
import { SPEEDBOAT_CREATURES } from './cast.speedboat.data';
import { SEA_CREATURES } from './cast.sea.data';
import { CASTLE_CREATURES } from './cast.castle.data';
import { SHIP_CREATURES } from './cast.ship.data';
import { ANTARCTICA_CREATURES } from './cast.antarctica.data';
import { STADIUM_CREATURES } from './cast.stadium.data';
import { CRICKET_CREATURES } from './cast.cricket.data';
import { WORKSHOP_CREATURES } from './cast.workshop.data';

/** How a part swings about its own point: the axis it turns on, how far (radians, the sign says which way first), and what it adds in full flight. */
export interface Limb {
  readonly axis: 'x' | 'y' | 'z';
  readonly swing: number;
}

/** The faces a model may wear; its parts named `ok_`, `hit_`, `sad_` and `wind_` show with their own, `nosad_` with all but the sad one. */
export const FACES = { ok: 0, hit: 1, sad: 2, wind: 3 } as const;
export type Face = keyof typeof FACES;

/** What a face adds to the way a body holds itself: its limbs held out (in swings), a nod, a lean, and how much quicker it moves. */
export interface FacePose {
  readonly raise?: number;
  readonly pitch?: number;
  readonly roll?: number;
  readonly quick?: number;
}

export type Rgb = readonly [number, number, number];

export interface CreatureKind {
  /** What it is made of where its colours say nothing. */
  readonly look: Look;
  /** Swings a second while it goes about its day, and how much more when it hurries. */
  readonly hz: number;
  /** How far it turns to the way it travels, radians (a duck shows its side, a gnome on a swing hardly turns). */
  readonly turn: number;
  /** A creature that hardly moves stands turned this far, so its depth is seen. */
  readonly rest: number;
  readonly limbs: Readonly<Record<string, Limb>>;
  /** What a splash multiplies its colour by: red, green, blue. */
  readonly wet: Rgb;
  /** The share of a splash's blue it takes while it stands (1 when left out): blue over yellow is olive, which hides a duck in a tree. */
  readonly dye?: number;
  /** How it holds itself for each face it has (none: only the happy one and the splashed one). */
  readonly poses?: Readonly<Partial<Record<Face, FacePose>>>;
  /** The Ink's width as a share of the creatures' (a big body wears a bolder line). */
  readonly ink?: number;
  /** How it nods, leans and rises at rest, in place of everyone's (`POSE`). */
  readonly idle?: { readonly nod: number; readonly sway: number; readonly rise: number };
  /** A thing that turns round and round as it goes, radians a second (loot). */
  readonly spin?: number;
  /** It is made of gold, and stays gold under a coloured light. */
  readonly gold?: boolean;
  /** A hit rocks its lean: radians at a full hit, and rocks a second. */
  readonly jolt?: { readonly roll: number; readonly hz: number };
}

/** What the singers share: they sway where they stand and hardly turn, so the face and the instrument are always seen. */
const singer = (limbs: CreatureKind['limbs']): CreatureKind => ({
  look: 'plain',
  hz: 1.1,
  turn: 0.35,
  rest: 0.26,
  limbs,
  wet: [1, 1, 1],
  poses: { ok: {}, sad: { pitch: 0.1, quick: 0.45 } },
});
const crow = (hz: number): CreatureKind => ({
  look: 'plain',
  hz,
  turn: 0.8,
  rest: 0.4,
  limbs: { wing_l: { axis: 'z', swing: -0.45 }, wing_r: { axis: 'z', swing: 0.45 } },
  wet: [0.8, 0.9, 1.2],
});

/** By the creature's picture id (`public/sprites/visitors/<id>.webp`); the model is `public/r3d/creatures/<id>.glb`. */
/** Baron Crow-Bar: the smooth model wears the soft straw wash, a bolder line and a post's sway; the first model (the kill switch) keeps the plain look. */
const crowBar = (look: Look, styled: boolean): CreatureKind => ({
  look,
  hz: 0.55,
  turn: 0.2,
  rest: 0.16,
  limbs: { arm_l: { axis: 'z', swing: -0.22 }, arm_r: { axis: 'z', swing: 0.22 } },
  wet: [0.8, 0.9, 1.2],
  poses: {
    ok: {},
    // Both arms thrown up, leaning at the player; then flopping; then hanging from the post.
    wind: { raise: 2.6, pitch: 0.16, roll: 0.06, quick: 3 },
    hit: { raise: -2.9, pitch: -0.18, roll: -0.09, quick: 4 },
    sad: { raise: -5.2, pitch: 0.12, quick: 0.5 },
  },
  ...(styled && { ink: BOSSLOOK.ink, idle: BOSSLOOK.idle, jolt: BOSSLOOK.jolt }),
});

export const CREATURES = {
  dust_bunny: {
    look: 'fur',
    hz: 1.5,
    turn: 0.62,
    rest: 0.24,
    limbs: {
      ear_l: { axis: 'z', swing: 0.2 },
      ear_r: { axis: 'z', swing: -0.2 },
      arm_l: { axis: 'z', swing: 0.28 },
      arm_r: { axis: 'z', swing: -0.28 },
    },
    wet: [1.12, 0.96, 1.08],
  },
  rubber_duck: {
    look: 'rubber',
    hz: 1.3,
    turn: 0.95,
    rest: 0.6,
    limbs: { wing_l: { axis: 'z', swing: -0.3 }, wing_r: { axis: 'z', swing: 0.3 } },
    wet: [1, 1, 1.4],
    dye: 0.35,
  },
  gnome: {
    look: 'plain',
    hz: 0.8,
    turn: 0.3,
    rest: 0.3,
    limbs: { leg_l: { axis: 'x', swing: 0.4 }, leg_r: { axis: 'x', swing: -0.4 } },
    wet: [0.9, 1, 1.15],
  },
  balloons: { look: 'rubber', hz: 0.6, turn: 0.35, rest: 0.25, limbs: {}, wet: [1, 1, 1] },
  seagull: {
    look: 'plain',
    hz: 2.2,
    turn: 0.85,
    rest: 0.45,
    limbs: { wing_l: { axis: 'z', swing: -0.55 }, wing_r: { axis: 'z', swing: 0.55 } },
    wet: [0.75, 0.95, 1.1],
  },
  bumblebee: {
    look: 'plain',
    hz: 9,
    turn: 0.8,
    rest: 0.5,
    limbs: { wing_l: { axis: 'z', swing: -0.5 }, wing_r: { axis: 'z', swing: 0.5 } },
    wet: [0.9, 0.95, 1.2],
  },
  cat: {
    look: 'plain',
    hz: 0.7,
    turn: 0.45,
    rest: 0.3,
    limbs: { tail: { axis: 'y', swing: 0.09 } },
    wet: [0.85, 0.9, 1.2],
  },
  ball_of_wool: {
    look: 'plain',
    hz: 2.4,
    turn: 0.55,
    rest: 0.3,
    limbs: {
      leg_l: { axis: 'x', swing: 0.7 },
      leg_r: { axis: 'x', swing: -0.7 },
      tail: { axis: 'y', swing: 0.5 },
    },
    wet: [1.1, 1.6, 2],
  },
  sock_puppet: {
    look: 'plain',
    hz: 1.7,
    turn: 0.6,
    rest: 0.35,
    limbs: { arm_l: { axis: 'z', swing: -0.5 }, arm_r: { axis: 'z', swing: 0.5 } },
    wet: [1.2, 0.9, 1.1],
  },
  singer_garden: singer({ flute: { axis: 'z', swing: 0.07 } }),
  singer_kitchen: singer({ sax: { axis: 'z', swing: 0.08 }, tail: { axis: 'z', swing: 0.22 } }),
  singer_jungle: singer({ box: { axis: 'z', swing: 0.07 } }),
  singer_funfair: singer({
    arm_l: { axis: 'z', swing: 0.22 },
    arm_r: { axis: 'z', swing: -0.22 },
    tail: { axis: 'z', swing: 0.16 },
  }),
  singer_disco: singer({ keytar: { axis: 'z', swing: 0.07 } }),
  singer_beach: singer({
    arm_l: { axis: 'z', swing: 0.2 },
    arm_r: { axis: 'z', swing: 0.2 },
  }),
  singer_castle: singer({ pipe: { axis: 'z', swing: 0.07 }, plume: { axis: 'z', swing: 0.14 } }),
  singer_haunted: singer({
    ear_l: { axis: 'z', swing: 0.1 },
    ear_r: { axis: 'z', swing: -0.1 },
    arm_r: { axis: 'z', swing: -0.14 },
  }),
  crow_bar: crowBar('straw', true),
  crow_bar_v1: crowBar('plain', false),
  crow_dive: crow(2.6),
  crow_cage: crow(2.3),
  pigeon: {
    look: 'plain',
    hz: 1.2,
    turn: 0.9,
    rest: 0.55,
    limbs: { wing_l: { axis: 'z', swing: 0.16 }, wing_r: { axis: 'z', swing: -0.16 } },
    wet: [0.85, 0.95, 1.15],
  },
  bananas: { look: 'plain', hz: 0.7, turn: 0.5, rest: 0.35, limbs: {}, wet: [1, 1, 1.1] },
  moth_squad: {
    look: 'plain',
    hz: 5,
    turn: 0.45,
    rest: 0.2,
    limbs: { wings_l: { axis: 'y', swing: 0.34 }, wings_r: { axis: 'y', swing: -0.34 } },
    wet: [0.8, 0.9, 1.15],
  },
  balloon_dog: {
    look: 'rubber',
    hz: 1.4,
    turn: 0.95,
    rest: 0.65,
    limbs: {
      ear_l: { axis: 'z', swing: 0.12 },
      ear_r: { axis: 'z', swing: -0.12 },
      tail: { axis: 'z', swing: 0.4 },
    },
    wet: [1, 1, 1],
  },
  // The Toy Shop's gang and toys (`tools/r3d/models/c_*.py`).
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
  // One row a world, each from its own `cast.<place>.data.ts`; BOSS is the Kitchen's and the Workshop's villains (`cast.bossa.data.ts`).
  ...KITCHEN_CREATURES,
  ...WORKSHOP_CREATURES,
  ...FUNFAIR_CREATURES,
  ...BOSS_CREATURES,
  ...STADIUM_CREATURES,
  ...CRICKET_CREATURES,
  ...SALOON_CREATURES,
  ...DESERT_CREATURES,
  ...JUNGLE_CREATURES,
  ...DINO_CREATURES,
  ...BEACH_CREATURES,
  ...SPEEDBOAT_CREATURES,
  ...SEA_CREATURES,
  ...CASTLE_CREATURES,
  ...SHIP_CREATURES,
  ...ANTARCTICA_CREATURES,
  // The loot of every world (`cast.loot.data.ts`).
  ...LOOT_CREATURES,
} satisfies Readonly<Record<string, CreatureKind>>;
export type CreatureId = keyof typeof CREATURES;

/** Its file: a villain's is his skeleton's. */
export const creaturePath = (id: CreatureId): string =>
  `r3d/creatures/${id in BOSS_CREATURES ? `${id}_rig` : id}.glb`;

/** The worlds whose singer has a model. */
export const MODELLED_SINGERS: readonly string[] = Object.keys(CREATURES)
  .filter((id) => id.startsWith('singer_'))
  .map((id) => id.slice('singer_'.length));
