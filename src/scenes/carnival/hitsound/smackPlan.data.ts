/**
 * What the re-voiced hits are made of (docs/COMBAT_FEEL_2026-12-30.md, U4), in layers of `audio/hits/`: every
 * hit has the smack (click and body) and a wet tail; a kill adds the burst, which nothing else plays; each
 * material keeps its own colour (a tock, a ting) and the pop still sounds the tune's note. Levels are the
 * peak the whole mix is set to, in layer gains (times `HIT_LEVEL` 0.5 and the master's 0.65 at the speaker).
 */

import type { HitMaterial, MaterialLayer } from './hitPlan.data';

export interface SmackSound {
  /** A hit that does not finish its target (for a boss, every hit). */
  readonly hit: readonly MaterialLayer[];
  /** Added when it does. */
  readonly kill: readonly MaterialLayer[];
  /** The peak of a hit and of a kill. */
  readonly level: number;
  readonly killLevel: number;
}

const L = (voice: MaterialLayer['voice'], gain: number, rate?: number): MaterialLayer =>
  rate === undefined ? { voice, gain } : { voice, gain, rate };

/** At the speaker: a soak 0.42, a kill 0.58 (the band's peak is 0.73 to 0.83, and 0.52 to 0.59 with the duck in). */
const SOAK = 1.3;
const KILL = 1.78;
const creature = (own: readonly MaterialLayer[], rate = 1): SmackSound => ({
  hit: [L('smack', 1, rate), L('wet', 0.4, rate), ...own],
  kill: [L('burst', 1.2), L('wet', 0.7, 0.85 * rate)],
  level: SOAK,
  killLevel: KILL,
});

export const SMACK_MATERIALS: Readonly<Record<HitMaterial, SmackSound>> = {
  soft: creature([L('pop', 0.4)]),
  hard: creature([L('tock', 0.6), L('pop', 0.35)]),
  treasure: creature([L('pop', 0.35), L('ting', 0.5)]),
  air: creature([L('pop', 0.45)], 1.15),
  sneak: creature([L('pop', 0.4)], 0.92),
  heavy: creature([L('drum', 0.8), L('pop', 0.3)], 0.88),
  plain: creature([L('pop', 0.35)]),
  // A shield takes it: metal over a small knock, and no burst whatever the ask says.
  shield: { hit: [L('clang', 0.8), L('smack', 0.4)], kill: [], level: 1.2, killLevel: 1.2 },
  'boss-body': {
    hit: [L('drum', 1), L('smack', 0.5), L('wet', 0.3)],
    kill: [L('burst', 0.8, 0.75)],
    level: 1.6,
    killLevel: 1.9,
  },
  'boss-weak': {
    hit: [L('drum', 1), L('smack', 0.8), L('wet', 0.45), L('pop', 0.35), L('ting', 0.4)],
    kill: [L('burst', 1, 0.75), L('wet', 0.5, 0.7)],
    level: 1.78,
    killLevel: 1.95,
  },
  // He cannot be hurt yet: the clang over a dull knock, well under a real hit.
  'boss-muted': { hit: [L('clang', 0.45), L('drum', 0.45)], kill: [], level: 0.8, killLevel: 0.8 },
};

/** The chain: a kill's burst climbs this many semitones a link (up to `links`), and the hit grows a little louder. */
export const SMACK_CHAIN = { semisPerLink: 1, links: 8, gainPerLink: 0.012 } as const;

/** Big and small things: the smack's and the burst's rate (from `HIT_SIZE`'s sizes). */
export const SMACK_SIZE = { big: 0.82, small: 1.12 } as const;

/** The best launcher is this much louder; the loudest any hit may peak (0.634 at the speaker). */
export const SMACK_POWER = 0.06;
export const SMACK_PEAK_MAX = 1.95;

/** The water's layers are played this much faster or slower at random, so two hits are never the same; the pitched layers are not. */
export const SMACK_JITTER = 0.04;

/** A kill also has the creature's own small voice: the bus its cry plays on, and that bus's level. */
export const CRY = { bus: 'cry', level: 2.1, minGapS: 0.12, delayS: 0.05 } as const;
