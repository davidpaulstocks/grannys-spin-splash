/**
 * The boss's rubber band (docs/PFT_PASS_PLAN_2026-12-24.md, bet A and item 4): every boss of the first
 * worlds is a short, sure win for anyone who keeps throwing. Each throw that lands takes at least
 * `1 / hitsToBeat` of his health, and from `startMs` into the fight every hit is multiplied by
 * `1 + (age - startMs) / rampMs`, so a slow player still beats him in about the world's cap. A skilled
 * player is no faster than before. Patience (when he gives up and leaves) is per world: never in the
 * first three, 60 s in worlds 4 to 8, the old 42 s after. Jeopardy rises a notch a world from world 2.
 */

export interface BandRow {
  /** The last world (1-based, journey order) of the row. */
  readonly upTo: number;
  /** A landed throw takes at least 1/this of his health (0: no floor). */
  readonly hitsToBeat: number;
  /** The multiplier starts this far into the fight, ms (Infinity: never). */
  readonly startMs: number;
  /** ...and adds 1 to every hit's damage each this-many ms after that. */
  readonly rampMs: number;
  /** He gives up and leaves after this long, ms (Infinity: never, so no give-up and no gloat). */
  readonly patienceMs: number;
}

export const BAND_ROWS: readonly BandRow[] = [
  // World 1, the taster: ends by itself by about 22 s for a casual lobber.
  { upTo: 1, hitsToBeat: 12, startMs: 10000, rampMs: 7000, patienceMs: Infinity },
  // World 2: hearts at risk, capped at about 30 s.
  { upTo: 2, hitsToBeat: 14, startMs: 15000, rampMs: 9000, patienceMs: Infinity },
  // World 3: the first guard window, capped at about 34 s.
  { upTo: 3, hitsToBeat: 16, startMs: 14000, rampMs: 8000, patienceMs: Infinity },
  // Worlds 4 to 8: the full guard and patience back, capped at about 40 s for a casual puller.
  { upTo: 8, hitsToBeat: 18, startMs: 18000, rampMs: 9000, patienceMs: 60000 },
  // From world 9: the old fight.
  { upTo: 99, hitsToBeat: 0, startMs: Infinity, rampMs: 1, patienceMs: 42000 },
];

/** The floor counts at most once in this long, ms: a launcher's several bolts share it, and tapping faster than a throw a second never earns more of it than a steady thrower does. */
export const FLOOR_ONCE_MS = 1000;
