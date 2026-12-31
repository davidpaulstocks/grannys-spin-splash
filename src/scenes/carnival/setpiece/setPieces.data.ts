/**
 * The set-piece creatures: up to three special characters a world, painted for that world and seen
 * nowhere else. The star is the big one with the world's signature move, the co-star another big one
 * with a different move, and the critter the small quick golden one that pays a lot. One row each;
 * sizes, splashes, pay and the wave each stands in follow from the row (`setPieceRules.ts`).
 */

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import type { BehaviourId, TargetArt } from '../targets.data';

export type Role = 'star' | 'costar' | 'critter';

export interface PieceExtras {
  /** It turns as it flies (radians a second). */
  readonly spin?: number;
  /** A rope from its swing's fixed point, in this colour. */
  readonly rope?: number;
  /** A painted shield it carries: these splashes land on the shield first. */
  readonly shield?: { readonly art: VisitorId; readonly hits: number };
  /** When it is sent off it breaks into this many small ones (they never break again). */
  readonly split?: { readonly art: VisitorId; readonly count: number };
  /** It drizzles (a rain cloud). */
  readonly rain?: boolean;
  /** Its own speed, px/s, for a move that is one of the ordinary behaviours. */
  readonly speed?: number;
}

/** A row: world, role, picture, move, size as a multiple of an ordinary creature, splashes, wave themes it likes, extras. */
export type PieceRow = readonly [
  place: string,
  role: Role,
  art: TargetArt,
  move: BehaviourId,
  scale: number,
  splashes: number,
  themes: readonly string[],
  extras?: PieceExtras,
];

const v = (id: VisitorId): TargetArt => ({ type: 'visitor', id });
const r = (id: string): TargetArt => ({ type: 'regular', id });
/** A gang member's own still (public/sprites/visitors/<id>.webp) that is no visitor of the old game. */
const g = (id: string): TargetArt => v(id as VisitorId);

const ROPE = 0x6b4a2e;
const VINE = 0x4f8a3c;
const THREAD = 0xd8d8e4;

export const PIECE_ROWS: readonly PieceRow[] = [
  ['garden', 'star', v('gnome'), 'swing', 2.3, 3, ['bouncy', 'stampede'], { rope: ROPE }],
  ['garden', 'costar', r('crow_dive'), 'loom', 2.5, 3, ['flyers', 'treats']],
  ['garden', 'critter', v('trophy'), 'dart', 0.72, 1, ['treats']],
  ['kitchen', 'star', r('jelly'), 'drop', 2.2, 3, ['bouncy']],
  ['kitchen', 'costar', r('tea_cosy_ghost'), 'boomerang', 1.9, 2, ['flyers']],
  ['kitchen', 'critter', r('tea_tray_saucer'), 'zoom', 0.8, 1, ['treats']],
  ['workshop', 'star', r('tumble_dryer'), 'hop', 2.2, 3, ['bouncy', 'stampede']],
  ['workshop', 'costar', r('hairdryer_hornet'), 'zoom', 1.7, 2, ['thieves']],
  ['workshop', 'critter', v('trophy'), 'drop', 0.8, 1, ['treats']],
  ['toyshop', 'star', v('kite'), 'figure8', 2.2, 3, ['flyers']],
  ['toyshop', 'costar', v('windup_mouse'), 'sidestep', 1.8, 3, ['thieves']],
  ['toyshop', 'critter', v('golden_train'), 'zoom', 0.85, 1, ['treats']],
  ['funfair', 'star', v('dodgem'), 'zoom', 2.0, 2, ['thieves', 'knights']],
  ['funfair', 'costar', v('seagull'), 'boomerang', 1.7, 2, ['flyers']],
  ['funfair', 'critter', v('trophy'), 'dart', 0.75, 1, ['treats']],
  ['disco', 'star', r('disco_peacock'), 'hop', 2.3, 3, ['bouncy']],
  ['disco', 'costar', r('disco_tape'), 'figure8', 1.8, 2, ['flyers']],
  ['disco', 'critter', v('crown'), 'boomerang', 0.8, 1, ['treats'], { spin: 7 }],
  [
    'bowling',
    'star',
    v('pin_rack'),
    'drop',
    2.1,
    3,
    ['knights'],
    { split: { art: 'grinning_pin', count: 3 } },
  ],
  ['bowling', 'costar', v('bowling_ball'), 'hop', 1.8, 3, ['bouncy'], { spin: 5 }],
  ['bowling', 'critter', v('trophy'), 'dart', 0.75, 1, ['treats']],
  ['office', 'star', v('swivel_chair'), 'zoom', 2.1, 3, ['stampede'], { spin: 6 }],
  ['office', 'costar', v('flying_papers'), 'boomerang', 1.9, 2, ['flyers']],
  ['office', 'critter', v('trophy'), 'dart', 0.75, 1, ['treats']],
  ['stadium', 'star', v('foam_hand'), 'loom', 2.5, 3, ['flyers']],
  ['stadium', 'costar', v('hedgehog'), 'hop', 1.7, 2, ['bouncy'], { spin: 8 }],
  ['stadium', 'critter', v('golden_football'), 'drop', 0.8, 1, ['treats']],
  ['cricket', 'star', v('cricket_bat'), 'boomerang', 2.2, 3, ['flyers'], { spin: 6 }],
  ['cricket', 'costar', v('mallard'), 'sidestep', 1.8, 2, ['thieves']],
  ['cricket', 'critter', v('golden_cricket_ball'), 'zoom', 0.7, 1, ['treats'], { spin: 9 }],
  ['car', 'star', v('happy_dog'), 'hop', 2.2, 3, ['bouncy']],
  ['car', 'costar', v('fluffy_dice'), 'swing', 2.0, 3, ['flyers'], { rope: THREAD }],
  ['car', 'critter', v('golden_car_key'), 'dart', 0.75, 1, ['treats']],
  ['train', 'star', v('steam_puff'), 'loom', 2.5, 3, ['flyers']],
  ['train', 'costar', v('conductor_mouse'), 'sidestep', 1.8, 2, ['thieves']],
  ['train', 'critter', v('golden_ticket'), 'figure8', 0.8, 1, ['treats']],
  ['saloon', 'star', v('tumbleweed'), 'hop', 2.3, 3, ['bouncy', 'stampede'], { spin: 4 }],
  ['saloon', 'costar', v('raccoon'), 'zoom', 1.8, 2, ['thieves']],
  ['saloon', 'critter', v('golden_horseshoe'), 'boomerang', 0.8, 1, ['treats'], { spin: 8 }],
  ['desert', 'star', v('sand_whirlwind'), 'figure8', 2.3, 3, ['stampede']],
  ['desert', 'costar', v('flying_rug'), 'boomerang', 2.0, 2, ['flyers']],
  ['desert', 'critter', v('golden_lamp'), 'dart', 0.8, 1, ['treats']],
  ['jungle', 'star', v('monkey'), 'swing', 2.2, 3, ['thieves'], { rope: VINE }],
  ['jungle', 'costar', r('jungle_macaw'), 'zoom', 1.8, 2, ['flyers']],
  ['jungle', 'critter', v('golden_idol'), 'hop', 0.8, 1, ['treats']],
  ['dino', 'star', v('pterodactyl'), 'zoom', 2.3, 2, ['flyers']],
  [
    'dino',
    'costar',
    v('dino_egg'),
    'drop',
    1.8,
    3,
    ['bouncy'],
    { split: { art: 'baby_raptor', count: 2 } },
  ],
  ['dino', 'critter', v('amber_gem'), 'dart', 0.75, 1, ['treats']],
  ['beach', 'star', v('hermit_crab'), 'sidestep', 2.2, 3, ['thieves']],
  ['beach', 'costar', v('pelican'), 'boomerang', 1.9, 2, ['flyers']],
  ['beach', 'critter', v('golden_starfish'), 'figure8', 0.8, 1, ['treats'], { spin: 5 }],
  ['speedboat', 'star', v('spray_wave'), 'loom', 2.5, 3, ['stampede']],
  ['speedboat', 'costar', v('dolphin'), 'hop', 1.9, 2, ['bouncy']],
  ['speedboat', 'critter', v('golden_anchor'), 'drop', 0.85, 1, ['treats']],
  ['ship', 'star', v('fishing_net'), 'swing', 2.3, 3, ['treats'], { rope: ROPE }],
  ['ship', 'costar', r('ship_flag'), 'figure8', 1.8, 2, ['flyers']],
  ['ship', 'critter', v('golden_compass'), 'dart', 0.8, 1, ['treats'], { spin: 5 }],
  ['sea', 'star', v('octopus'), 'figure8', 2.2, 3, ['thieves']],
  ['sea', 'costar', v('pufferfish'), 'boomerang', 1.7, 2, ['flyers']],
  ['sea', 'critter', v('golden_seahorse'), 'zoom', 0.8, 1, ['treats']],
  // Its painted shield would be a flat card before a modelled body: the two splashes the shield took are the dragon's own.
  ['castle', 'star', g('castle_dragon'), 'boomerang', 2.2, 4, ['knights']],
  ['castle', 'costar', g('castle_raven'), 'zoom', 1.7, 2, ['thieves', 'flyers']],
  ['castle', 'critter', v('golden_key'), 'dart', 0.75, 1, ['treats']],
  ['haunted', 'star', v('ghost'), 'loom', 2.5, 3, ['flyers']],
  ['haunted', 'costar', v('spider'), 'swing', 1.9, 2, ['thieves'], { rope: THREAD }],
  ['haunted', 'critter', v('golden_sweet'), 'drop', 0.8, 1, ['treats']],
  ['mountains', 'star', v('fluffy_cloud'), 'drift', 2.5, 4, ['flyers'], { rain: true, speed: 190 }],
  ['mountains', 'costar', v('mountain_goat'), 'hop', 1.9, 3, ['bouncy']],
  ['mountains', 'critter', v('golden_cowbell'), 'swing', 0.9, 1, ['treats'], { rope: ROPE }],
  // The old one broke into three painted bergs: beside a modelled body they were flat cards.
  ['antarctica', 'star', g('ice_berg'), 'loom', 2.4, 4, ['stampede']],
  ['antarctica', 'costar', g('ice_seal'), 'sidestep', 1.8, 2, ['thieves']],
  ['antarctica', 'critter', v('golden_fish'), 'dart', 0.8, 1, ['treats']],
  ['space', 'star', v('alien'), 'zoom', 2.2, 3, ['thieves']],
  [
    'space',
    'costar',
    v('asteroid'),
    'drop',
    1.9,
    3,
    ['bouncy'],
    { split: { art: 'asteroid', count: 3 } },
  ],
  ['space', 'critter', v('golden_planet'), 'figure8', 0.85, 1, ['treats']],
];

/** An ordinary creature's size, px: a piece's scale multiplies it. */
export const BASE_SIZE_PX = 130;
/** A set piece's nominal speed (its own moves keep their own time; an ordinary move reads a row's `speed`). */
export const PIECE_SPEED = 100;

/** Pay: gold a splash before the move's difficulty, how that grows with splashes, and what a small quick one is worth. */
export const PIECE_PAY = {
  perSplash: 34,
  splashPower: 0.9,
  smallBonus: 3,
  /** A looming piece splashed when it has come right up pays this much more (a late splash pays more). */
  lateBonus: 1,
  roundTo: 5,
} as const;

/** How hard each move is to hit (1: it more or less waits for you). */
export const DODGE: Readonly<Partial<Record<BehaviourId, number>>> = {
  zoom: 2,
  dart: 1.7,
  boomerang: 1.4,
  figure8: 1.4,
  hop: 1.3,
  swing: 1.2,
  drop: 1.2,
  sidestep: 1.1,
  loom: 1,
  drift: 1,
};

/** A piece broken off a bigger one: small, one splash, and it bounces away. */
export const BIT = { sizePx: 92, gold: 18, speed: 250, popUp: 520, spread: 260 } as const;
