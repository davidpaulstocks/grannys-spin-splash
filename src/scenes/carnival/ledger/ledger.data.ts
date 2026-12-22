/** The loop ledger's numbers (docs/BREAKTHROUGH_STRATEGY.md section 5, M2). */

/** The seconds the ledger watches, and the horizons that split short, medium and long loops. */
export const LEDGER = {
  fromS: 3,
  toS: 240,
  mediumFromS: 10,
  longFromS: 60,
  /** Rule 2: a medium or long loop may only close when a loop of the same or longer horizon opened this long before. */
  coverGapS: 3,
  /** Rule 3: no more than this many medium or long closures in any window of this length. */
  burstMax: 2,
  burstWindowS: 10,
  /** Rule 4: no stretch longer than this without a loop of a kind not opened in the window before it. */
  newKindEveryS: 45,
  newKindWindowS: 30,
} as const;

export type LoopKind =
  | 'wave'
  | 'singer'
  | 'fuse'
  | 'gag'
  | 'prize'
  | 'boss'
  | 'thief'
  | 'hidden'
  | 'drop';

/** The middling simulated player the script is built from. */
export const SIM_PLAYER = {
  /** Padlock progress units a second (a pop is 1, a drenched singer 6). */
  progressPerS: 0.6,
  /** Seconds from the waves' end to the boss beaten. */
  bossFightS: 30,
  /** The singers of a round are open this long after they arrive. */
  singerOpenS: 30,
  /** Seconds a player takes to shoot a fuse that has just become ready. */
  reactS: 4,
  /** Seconds the fuse's flood lasts, from the payoffs. */
  floodS: 12,
} as const;
