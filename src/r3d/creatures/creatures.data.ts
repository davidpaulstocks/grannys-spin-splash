/** Every number of the Garden's modelled creatures (docs/CREATURES3D_2026-12-29.md): who has a model, how its parts swing and how the bodies turn. */

import type { Look } from '../paint/paint.data';

/** The kill switch. With it on, the creatures are 3D where the diorama plays and the link says `creatures3d=1`. */
export const CREATURES3D_ON = true;

/** How a part swings about its own point: the axis it turns on, how far (radians, the sign says which way first), and what it adds in full flight. */
export interface Limb {
  readonly axis: 'x' | 'y' | 'z';
  readonly swing: number;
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
}

/** By the creature's picture id (`public/sprites/visitors/<id>.webp`); the model is `public/r3d/creatures/<id>.glb`. */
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
    wet: [1.75, 0.95, 1.15],
  },
  rubber_duck: {
    look: 'rubber',
    hz: 1.3,
    turn: 0.95,
    rest: 0.6,
    limbs: { wing_l: { axis: 'z', swing: -0.3 }, wing_r: { axis: 'z', swing: 0.3 } },
    wet: [1, 1, 1.4],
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
} as const satisfies Readonly<Record<string, CreatureKind>>;
export type CreatureId = keyof typeof CREATURES;

export const creaturePath = (id: CreatureId): string => `r3d/creatures/${id}.glb`;

/** The most of one kind drawn at once: past it the rest stay stickers. */
export const MAX_OF_A_KIND = 26;

export const POSE = {
  /** Speed at which a body is turned all the way to its travel, px/s, and how slowly it comes round. */
  turnAt: 130,
  easeMs: 140,
  /** It looks toward the aim: this far round for an aim this far off, radians and px. */
  aimYaw: 0.34,
  aimPitch: 0.2,
  aimAt: 420,
  /** Under this speed it takes its rest turn, px/s. */
  still: 14,
  /** A hit rocks it back (radians at a full squash) and swells it toward the eye. */
  hitPitch: 0.55,
  hitDeep: 0.5,
  /** Behind the bush or the tree it is this much smaller, so its feet never show under the leaves. */
  behind: 0.85,
  /** The bob: a nod and a sway, radians, and a rise as a share of its size. */
  nod: 0.07,
  sway: 0.05,
  rise: 0.022,
  /** Flung: head over heels this fast, radians a second, limbs this much wilder and quicker. */
  tumble: 7.5,
  flail: 2.4,
  flailHz: 5,
  /** Hurrying swings the limbs this much quicker at full speed. */
  hurry: 0.8,
} as const;

/** The Ink line, logical px. */
export const CREATURE_INK_PX = { near: 3.2, low: 2.6 } as const;

/** How deep a creature's own slot is, as a share of its size: nothing in one slot can cut into another. */
export const SLOT = 1.15;

/** Drawn between the shadows and nothing: bodies, their Ink, then the bush and the tree over what is behind them. */
export const ORDER = { body: 3, ink: 4, cover: 5 } as const;

/** Pictures lifted above this in the scene (held over a card or a dark screen) are drawn by the game itself. */
export const LIFTED_DEPTH = 12;
