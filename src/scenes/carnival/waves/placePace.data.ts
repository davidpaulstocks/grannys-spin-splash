/**
 * How the first worlds are paced (docs/PLAYTEST_CARNIVAL_2026-12-23_desktop.md): eight of ten desktop
 * players were chaining and winning and left in waves 3 to 5, 26 to 63 s in, before the first prize
 * at about 48 s and the boss at about 66 s ever came. So the first three worlds play fewer of the
 * round's five wave slots, smaller, and light their first padlock after the first wave: a launcher
 * in hand by about 20 s and the boss by about 40 s for a player who keeps splashing. From the fourth
 * world on a round is the plain five waves. Every number here; the rules are in `placePace.ts`.
 */

import { CAGE } from '../carnival.data';

/** One world's round. */
export interface PlacePace {
  /** The slots of the round's five that are played, in order: always slot 1 first; the last is the boss's wave. */
  readonly slots: readonly number[];
  /** The slots whose clear lights padlock 0 and padlock 1 (the third is the boss's). */
  readonly lockAfter: readonly [number, number];
  /** Scales every wave's count. */
  readonly quotaScale: number;
}

/** A round as the ladder was written: five waves, the padlocks after waves 2 and 4. */
export const PLAIN_PACE: PlacePace = { slots: [1, 2, 3, 4, 5], lockAfter: [2, 4], quotaScale: 1 };

/**
 * The first worlds by journey index (Garden, Kitchen, Workshop). Each has something new about every
 * fifteen seconds: the first padlock (a new launcher), the world's set piece, its big moment, the boss.
 */
export const OPENING_PACES: readonly PlacePace[] = [
  { slots: [1, 2, 3], lockAfter: [1, 2], quotaScale: 0.8 },
  { slots: [1, 2, 3, 5], lockAfter: [1, 3], quotaScale: 0.65 },
  { slots: [1, 2, 3, 5], lockAfter: [1, 3], quotaScale: 0.7 },
];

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
} as const;

/** What the timeline must meet in the first three worlds, ms from the world's first frame. */
export const PACE_TARGETS = {
  firstPadlockMs: 25000,
  bossStartMs: 45000,
  /** The longest stretch with nothing new (a padlock, a set piece, a big moment, the boss). */
  newEveryMs: 16000,
} as const;
