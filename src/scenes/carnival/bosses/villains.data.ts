/**
 * The place villains (owner, 2026-12-22: bosses should be the most dramatic characters, each a villain
 * native to its place who plainly hates the music and would cage a singer). Each is painted in
 * Flow in three or four poses (idle taunt, attack wind-up, hurt, and a defeated sulk for some) and
 * is swapped by state (`BossDamage`). Places 1 to 24 have one (the later ones are in
 * `villains.later.data.ts`); the Space Station still uses its scaled-up cast creature. Pictures are `public/sprites/visitors/<file>.webp`, fetched with the fight.
 */

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import type { Archetype } from './placeBosses.data';
import { LATER_VILLAINS } from './villains.later.data';

/** The picture files (no extension) of one villain's poses. */
export interface BossPoses {
  readonly idle: string;
  readonly windup: string;
  readonly hurt: string;
  /** Shown from the moment it is beaten; falls back to the hurt pose. */
  readonly defeated?: string;
  /** Shown while it taunts (its name card and idle taunts), when it has one. */
  readonly laugh?: string;
}

/** Small painted extras that crowd a villain: crows round the scarecrow. */
export interface Retinue {
  /** Files (no extension), one picture each, cycled over the flock. */
  readonly files: readonly string[];
  readonly count: number;
  /** Picture size, px, and orbit radius as a share of the boss's size. */
  readonly sizePx: number;
  readonly orbit: number;
}

export type EmoteId = 'silence' | 'anger';

export interface Villain {
  readonly placeId: string;
  readonly name: string;
  readonly archetype: Archetype;
  readonly poses: BossPoses;
  readonly weak: { readonly x: number; readonly y: number; readonly r: number };
  readonly sizePx: number;
  readonly retinue?: Retinue;
  /** A painted picture that flies in over the intro (the garden's cage-carrying crow). */
  readonly entrance?: string;
}

/** A picture file used where the target tables expect a visitor id (their key and path are the same shape). */
export const asVisitorId = (file: string): VisitorId => file as VisitorId;

const FIRST_VILLAINS: readonly Villain[] = [
  {
    placeId: 'garden',
    name: 'Baron Crow-Bar',
    archetype: 'bomber',
    poses: {
      idle: 'crow_bar_idle',
      windup: 'crow_bar_windup',
      hurt: 'crow_bar_hurt',
      defeated: 'crow_bar_defeated',
    },
    weak: { x: 0, y: -0.27, r: 0.13 },
    sizePx: 540,
    retinue: { files: ['crow_dive', 'crow_cage'], count: 3, sizePx: 110, orbit: 0.5 },
    entrance: 'crow_cage',
  },
  {
    placeId: 'kitchen',
    name: 'Chef Chop-Chop',
    archetype: 'sprinkler',
    poses: {
      idle: 'chef_idle',
      windup: 'chef_windup',
      hurt: 'chef_hurt',
      defeated: 'chef_defeated',
    },
    weak: { x: 0, y: -0.2, r: 0.12 },
    sizePx: 520,
  },
  {
    placeId: 'workshop',
    name: 'Rivet Rex',
    archetype: 'fanner',
    poses: {
      idle: 'rivet_idle',
      windup: 'rivet_windup',
      hurt: 'rivet_hurt',
      defeated: 'rivet_defeated',
    },
    weak: { x: 0, y: -0.2, r: 0.13 },
    sizePx: 520,
  },
  {
    placeId: 'toyshop',
    name: 'Jack Snap',
    archetype: 'bomber',
    poses: {
      idle: 'jack_idle',
      windup: 'jack_windup',
      hurt: 'jack_hurt',
      defeated: 'jack_defeated',
    },
    weak: { x: 0, y: -0.3, r: 0.12 },
    sizePx: 520,
  },
  {
    placeId: 'funfair',
    name: 'Ringmaster Grimm',
    archetype: 'ringer',
    poses: {
      idle: 'grimm_idle',
      windup: 'grimm_windup',
      hurt: 'grimm_hurt',
      defeated: 'grimm_defeated',
    },
    weak: { x: 0, y: -0.2, r: 0.1 },
    sizePx: 540,
  },
  {
    placeId: 'disco',
    name: 'Count Glitterball',
    archetype: 'sprinkler',
    poses: {
      idle: 'glitter_idle',
      windup: 'glitter_windup',
      hurt: 'glitter_hurt',
      defeated: 'glitter_defeated',
      laugh: 'glitter_laugh',
    },
    weak: { x: 0, y: -0.1, r: 0.14 },
    sizePx: 520,
    entrance: 'glitter_entrance',
  },
];

/** Every painted villain, in journey order. */
export const VILLAINS: readonly Villain[] = [...FIRST_VILLAINS, ...LATER_VILLAINS];

/** The villain of a place, if it has one. */
export const villainOf = (placeId: string): Villain | undefined =>
  VILLAINS.find((v) => v.placeId === placeId);
