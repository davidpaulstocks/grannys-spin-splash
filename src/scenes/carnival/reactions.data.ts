/** What a pop looks like by kind and shot quality (owner: a clean hit knocks it flying, a graze wobbles it). */

import type { TargetKind } from './targets.data';

export type Quality = 'graze' | 'clean' | 'bullseye';
/** The one-hit exits: burst explodes in water and stars; fling ricochets off an edge once; spinfly is launched off the stage; flop plops and slides; popup shoots up with a ping. pop: swells and goes; confetti: pop with coloured paper; coinburst: spills coins; deflate: sags flat and drops; flip: tumbles up and away; fling: flies off, bounces once; spinfly: spins and flies, bounces, knocks others. */
export type Reaction =
  | 'pop'
  | 'confetti'
  | 'coinburst'
  | 'deflate'
  | 'flip'
  | 'fling'
  | 'spinfly'
  | 'burst'
  | 'flop'
  | 'popup';

/** A hit within this share of a target's hit radius from its centre is a bullseye, then clean. */
export const BULLSEYE_SHARE = 0.3;
export const CLEAN_SHARE = 0.72;
/** Hit points a hit takes by quality. */
export const DAMAGE_BY_QUALITY: Readonly<Record<Quality, number>> = {
  graze: 1,
  clean: 1,
  bullseye: 2,
};
/** Gold multiplier by quality (a perfect pays more). */
export const GOLD_BY_QUALITY: Readonly<Record<Quality, number>> = {
  graze: 1,
  clean: 1.2,
  bullseye: 2,
};

/** The reaction when a hit of this quality pops a target of this kind. */
export const REACTIONS: Readonly<Record<TargetKind, Readonly<Record<Quality, Reaction>>>> = {
  plain: { graze: 'pop', clean: 'fling', bullseye: 'spinfly' },
  treat: { graze: 'coinburst', clean: 'coinburst', bullseye: 'coinburst' },
  baddie: { graze: 'pop', clean: 'flip', bullseye: 'spinfly' },
  thief: { graze: 'fling', clean: 'spinfly', bullseye: 'spinfly' },
  blocker: { graze: 'deflate', clean: 'deflate', bullseye: 'fling' },
  giant: { graze: 'deflate', clean: 'flip', bullseye: 'spinfly' },
  singer: { graze: 'confetti', clean: 'confetti', bullseye: 'confetti' },
};

/** Flight of a flung target: launch speed px/s, spin rad/s, bounces, seconds it may fly. */
export const FLIGHT: Readonly<
  Record<
    'fling' | 'spinfly' | 'flip' | 'flop' | 'popup',
    { speed: number; spin: number; bounces: number; seconds: number }
  >
> = {
  fling: { speed: 900, spin: 7, bounces: 1, seconds: 0.8 },
  spinfly: { speed: 1500, spin: 18, bounces: 0, seconds: 0.8 },
  flip: { speed: 420, spin: 12, bounces: 0, seconds: 0.7 },
  flop: { speed: 300, spin: 2.5, bounces: 0, seconds: 0.7 },
  popup: { speed: 1000, spin: 6, bounces: 0, seconds: 0.6 },
};
/** A flung target hurts what it hits, once each; this many hit points. */
export const KNOCK_DAMAGE = 1;
/** Seconds between trail puffs of a flying target. */
export const TRAIL_EVERY_S = 0.035;

/** Zany words that pop up with a reaction (slapstick, short). */
export const REACTION_WORDS: Readonly<Record<Reaction, readonly string[]>> = {
  pop: ['Pop!', 'Splat!', 'Boing!'],
  confetti: ['Ta-da!', 'Hooray!'],
  coinburst: ['Cha-ching!', 'Gold galore!'],
  deflate: ['Pfffft!', 'Oh dear!'],
  flip: ['Wheee!', 'Whoops!'],
  fling: ['Yikes!', 'Zoom!'],
  spinfly: ['Wahey!', 'Bye bye!', 'Spin cycle!'],
  burst: ['Kaboom!', 'Splash!', 'Splosh!'],
  flop: ['Plop!', 'Squelch!', 'Oof!'],
  popup: ['Ping!', 'Boing!', 'Up!'],
};
/** Words for a thief that gets away with the loot, and one shot down. */
export const THIEF_ESCAPE_WORDS: readonly string[] = ['Ha ha!', 'Nyah nyah!', 'Tee hee!'];
