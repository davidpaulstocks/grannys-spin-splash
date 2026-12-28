/**
 * How the first worlds are paced. The playtests of 2026-12-23 and the fit test of build 24b
 * (docs/PFT_PASS_PLAN_2026-12-24.md) showed players leaving in long rounds and in the calm before the
 * boss. So the first three worlds play three of the round's five wave slots (the Garden's third is the
 * golden parade itself), worlds four to eight play four, and from world nine a round is the plain five
 * waves. Every number here; the rules are in `placePace.ts` and `paceSetup.ts`.
 */

import { CAGE } from '../carnival.data';
import { GARDEN_BALANCE_ON } from './swarm.data';

/** One world's round. */
export interface PlacePace {
  /** The slots of the round's five that are played, in order: always slot 1 first; the last is the boss's wave. */
  readonly slots: readonly number[];
  /** The slots whose clear lights padlock 0 and padlock 1 (the third is the boss's). */
  readonly lockAfter: readonly [number, number];
  /** Scales every wave's count. */
  readonly quotaScale: number;
  /** The slot the world's big moment comes in, before the moment's own (a short round puts it early). */
  readonly momentIn?: number;
  /** The slot the world's star set piece comes in, before its own liking (1 is allowed: a short round opens with it). */
  readonly pieceIn?: number;
  /** The boss's shadow looms over the round's last wave, not only after it (he lands straight over it). */
  readonly shadowLooms?: boolean;
  /** This world's wave clock, ms (omitted: the opening worlds' `OPENING_WAVE_TIMEOUT_MS`). */
  readonly timeoutMs?: number;
}

/** A round as the ladder was written: five waves, the padlocks after waves 2 and 4. */
export const PLAIN_PACE: PlacePace = { slots: [1, 2, 3, 4, 5], lockAfter: [2, 4], quotaScale: 1 };

/**
 * The first worlds by journey index (Garden, Kitchen, Workshop): the taster and the start of the
 * climb (docs/PFT_PASS_PLAN_2026-12-24.md items 1 and 2). The Garden's third wave is the golden
 * parade itself; the Kitchen and the Workshop play three waves (the set piece in the first, the big
 * moment in the second) and the boss's. The boss lands over the last wave's stragglers.
 */
export const OPENING_PACES: readonly PlacePace[] = [
  // GARDEN BALANCE 2026-12-29 (docs/GARDEN_BALANCE_2026-12-29.md). Before: slots [1, 2, 3], lockAfter [1, 2], no own clock
  // (a 45 to 65 s place). Now a five-wave place of about 2.5 to 3.5 minutes for a casual player with a padlock every
  // 20 to 25 s; `GARDEN_BALANCE_ON = false` in `swarm.data.ts` restores the old numbers.
  GARDEN_BALANCE_ON
    ? {
        slots: [1, 2, 3, 4, 5],
        lockAfter: [1, 3],
        quotaScale: 0.7,
        shadowLooms: true,
        timeoutMs: 26000,
      }
    : { slots: [1, 2, 3], lockAfter: [1, 2], quotaScale: 0.7, shadowLooms: true },
  {
    slots: [1, 2, 5],
    lockAfter: [1, 2],
    quotaScale: 0.65,
    pieceIn: 1,
    momentIn: 2,
    shadowLooms: true,
  },
  {
    slots: [1, 2, 5],
    lockAfter: [1, 2],
    quotaScale: 0.7,
    pieceIn: 1,
    momentIn: 2,
    shadowLooms: true,
  },
];

/** Worlds four to eight (item 3): four of the five slots, padlocks after waves 1 and 3; the plain five from world nine. */
export const MIDDLE_PACE: PlacePace = { slots: [1, 2, 3, 5], lockAfter: [1, 3], quotaScale: 0.65 };
/** How many worlds after the opening ones play the middle pace. */
export const MIDDLE_WORLDS = 5;

/** A wave's clock in the first worlds (it was 22 s everywhere), and the parade wave's, ms. */
export const OPENING_WAVE_TIMEOUT_MS = 14000;
/** The parade wave: its balloons and only this many others, and the clock ends it after this long. */
export const PARADE_WAVE = { fillers: 4, timeoutMs: 8000 } as const;

/**
 * A driven player, for the timeline the tests hold these worlds to (`paceTimeline.ts`): a player who
 * splashes whatever turns up within a moment (each padlock then pops by itself). All ms.
 */
export const DRIVEN = {
  /** From the last group's leader being thrown to the wave's last creature splashed (the group is hurried in, then soaked). */
  clearLagMs: 2200,
  /** A set piece is soaked this long after it enters; a big moment this long. */
  pieceSoakMs: 3000,
  momentSoakMs: 4500,
  /** From a padlock lighting (its wave's clear) to it breaking by itself: `CAGE.autoBreakMs`. */
  lockBreakMs: CAGE.autoBreakMs,
  /**
   * The time a padlock costs the waves: the crack's freeze (`CAGE.crackStopMs`, 130) and the prize's
   * hold in slow motion (`PADLOCK_SHOW.flyAtMs` 700 at 0.3 speed: 490 lost). The break itself and the
   * prize's flight play over the clear, the breather and the next wave, which run on behind them.
   */
  lockLostMs: 650,
} as const;

/** What the timeline must meet in the first three worlds, ms from the world's first frame. */
export const PACE_TARGETS = {
  firstPadlockMs: 25000,
  /**
   * The Garden's boss, driven and slow (`SLOW_CLEAR_LAG_MS`); the Kitchen's and the Workshop's. Raised
   * from 27 s and 30 s with SWARM (docs/UPLIFT_2026-12-25.md): a full wall throws about twice the creatures,
   * so the driven model meets him at about 29 s and 33 s (the plan's gate window is 28 to 42 s).
   */
  bossStartMs: 31000,
  bossStartSlowMs: 40000,
  climbBossStartMs: 35000,
  climbBossStartSlowMs: 45000,
  /** Worlds four to eight, driven. */
  middleBossStartMs: 42000,
  /** The longest stretch with nothing new (a padlock, a set piece, a big moment, the boss). */
  newEveryMs: 15000,
  /** The first thing to splash, from the world's first frame. */
  firstTargetMs: 2000,
} as const;

/** A slow player's lag from a wave's last throw to its last creature splashed, ms (the plan's gate). */
export const SLOW_CLEAR_LAG_MS = 6000;
