/** The Garden's length (docs/GARDEN_FIRST30_2026-12-29.md, B): the long path is the game; the quick one is an alternative to compare. */

import type { PlacePace } from '../waves/placePace.data';

/** Everyone plays the quick Garden (the long one is the default). */
export const GARDEN_QUICK = false as boolean;
/** Deal `gardenlen` 50/50 to every player and report it (one fit test's switch; off, nobody is dealt and nothing is sent). */
export const GARDENLEN_DEALT = false as boolean;

export const GARDENLEN_PLACE = 'garden';

/** The kill switch for the quick Garden's own rules (WP2, docs/WP2_QUICK_2026-12-30.md): false (or `?quick=0` in a test build) is the Garden as it stood, whatever the arm. */
export const QUICK_ON = true;
export const QUICK_PARAM = 'quick';

/**
 * The quick Garden's round: two crowds, then the villain (the bar fills at about 36 progress, usually in the
 * first wave and a half). Its padlocks go by `QUICK_MARKS`, not by `lockAfter`, which only the cues read.
 * The crowds' sizes are `GARDEN_WAVES` in `swarm.data.ts`: `quotaScale` counts only with the swarm off.
 */
export const QUICK_PACE: PlacePace = {
  slots: [1, 2],
  lockAfter: [1, 2],
  quotaScale: 0.7,
  shadowLooms: true,
  timeoutMs: 26000,
};

/** What the padlocks and the bar ask for (the plain game's are in `arc.data.ts`). */
export interface LockMarks {
  /** Progress that breaks each padlock; the last is the bar's full mark. */
  readonly thresholds: readonly number[];
  /** After this long a round gives progress for nothing, ms, at `mercyPerS` a second. */
  readonly mercyFromMs: number;
  readonly mercyPerS: number;
  /** Whether a padlock waits for its wave to be cleared (the plain game) or lights the moment its mark is reached. */
  readonly gateByWaves: boolean;
  /** The round's clock, ms, before which each padlock (and so the full bar) may not light, so a lucky first splash cannot skip the story. */
  readonly earliestMs: readonly number[];
  /** The calm between a full bar's drain and the villain, ms (the plain game's is `BARFULL.holdMs`). */
  readonly holdMs: number;
}

/** Padlocks at about 7, 18 and 36 (the plain 12, 30 and 54); the free fill starts at 22 s. */
export const QUICK_MARKS: LockMarks = {
  thresholds: [7, 18, 36],
  mercyFromMs: 22000,
  mercyPerS: 2,
  gateByWaves: false,
  earliestMs: [6500, 12000, 25000],
  holdMs: 1200,
};

/** The session's survival marks, s of live play (`gardenlen-quick|long/alive-<s>`). */
export const QUICK_ALIVE_MARKS_S = [30, 60, 180] as const;
/**
 * Whether the alive marks are sent to Poki. Off until WP1's name budget has the six names
 * (`gardenlen-quick/alive-30|60|180`, `gardenlen-long/alive-30|60|180`); WP1's helper can instead call
 * `plugQuickMarks` in `quickMarks.ts` to take them.
 */
export const QUICK_MARKS_LIVE = false as boolean;
