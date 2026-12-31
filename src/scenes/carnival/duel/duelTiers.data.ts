/**
 * How the duel scales (package D5 owns this file and `ladder.ts`): how many questions before he opens,
 * how long the warning is, and what is mixed in. Never what a mistake costs. A stage is the worlds won
 * plus one (`worldNumber`).
 */

import type { QuestionKind } from './duel.types';

export interface DuelTier {
  /** The last stage of the band. */
  readonly upTo: number;
  readonly questions: number;
  /** The warning at the band's first stage and at its last (even steps between), ms. */
  readonly warnMs: readonly [number, number];
  /** A throw's wind-up pose before the thing leaves his hand, ms. */
  readonly poseMs: number;
  readonly kinds: readonly QuestionKind[];
  readonly shield: boolean;
  /** Small pale harmless things fly with the gold one. */
  readonly decoys: boolean;
  /** He keeps moving while he winds up. */
  readonly movesInWindup: boolean;
  /** On his last pair of hearts: his rests are this share as long, and a perfect return takes the pair. */
  readonly lastRest: number;
  readonly perfectFinishes: boolean;
  /** Added to his rest after a round she sent nothing back of: he gloats, so a miss is not followed at once by the next blow, ms. */
  readonly gloatMs: number;
  /** A blow that lands ends the round there (a series never costs her more than one heart). */
  readonly blowEnds: boolean;
  /** Whose last heart a blow does not take: nobody's, one's who throws at him and is still learning (`LEARNT_THROWS`), or any thrower's. */
  readonly spares: 'none' | 'learner' | 'always';
}

/** A player who has sent this many throws back in a fight has learnt it. One can be luck: a throw at him may meet the gold thing on the way. */
export const LEARNT_THROWS = 2;

export const DUEL_TIERS: readonly DuelTier[] = [
  {
    upTo: 1,
    questions: 1,
    warnMs: [1400, 1400],
    poseMs: 800,
    kinds: ['throw'],
    shield: false,
    decoys: false,
    movesInWindup: false,
    lastRest: 1,
    perfectFinishes: false,
    gloatMs: 300,
    blowEnds: false,
    spares: 'learner',
  },
  {
    upTo: 3,
    questions: 1,
    warnMs: [1300, 1200],
    poseMs: 800,
    kinds: ['throw', 'lunge'],
    shield: false,
    decoys: false,
    movesInWindup: false,
    lastRest: 1,
    perfectFinishes: false,
    gloatMs: 300,
    blowEnds: false,
    spares: 'learner',
  },
  {
    upTo: 8,
    questions: 1,
    warnMs: [1100, 1100],
    poseMs: 700,
    kinds: ['throw', 'lunge'],
    shield: true,
    decoys: false,
    movesInWindup: false,
    lastRest: 1,
    perfectFinishes: false,
    gloatMs: 3000,
    blowEnds: false,
    spares: 'none',
  },
  {
    upTo: 16,
    questions: 2,
    warnMs: [1100, 1080],
    poseMs: 600,
    kinds: ['throw', 'lunge'],
    shield: true,
    decoys: true,
    movesInWindup: true,
    lastRest: 1,
    perfectFinishes: false,
    gloatMs: 3000,
    blowEnds: true,
    spares: 'none',
  },
  {
    upTo: 25,
    questions: 3,
    warnMs: [900, 900],
    poseMs: 500,
    kinds: ['throw', 'lunge'],
    shield: true,
    decoys: true,
    movesInWindup: true,
    lastRest: 0.7,
    perfectFinishes: true,
    gloatMs: 3000,
    blowEnds: true,
    spares: 'none',
  },
];

/** The help after a knock-out in this world. */
export interface DuelRung {
  readonly warnScale: number;
  readonly fewerQuestions: number;
  /** The gold thing's hit circle. */
  readonly circleScale: number;
  /** He opens by himself after every throw. */
  readonly selfOpens: boolean;
  readonly extraHearts: number;
  /** She cannot lose again: a blow never takes her last heart while she throws at him. */
  readonly sure: boolean;
}

/** By knock-outs in this world: the first try, the second, the third (which cannot be lost by anyone who throws) and any after. */
export const DUEL_RUNGS: readonly DuelRung[] = [
  {
    warnScale: 1,
    fewerQuestions: 0,
    circleScale: 1,
    selfOpens: false,
    extraHearts: 0,
    sure: false,
  },
  {
    warnScale: 1.5,
    fewerQuestions: 1,
    circleScale: 1.2,
    selfOpens: false,
    extraHearts: 0,
    sure: false,
  },
  {
    warnScale: 1.7,
    fewerQuestions: 2,
    circleScale: 1.2,
    selfOpens: true,
    extraHearts: 1,
    sure: true,
  },
];

/** A page too slow for timing (`slow` in `planFor`): the warning is longer and any hit on him in a wind-up is the return. */
export const SLOW_PAGE = { warnScale: 1.5 } as const;
