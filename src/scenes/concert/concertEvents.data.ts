/** Every number of the Concert's continuous events (reports/Breakthrough strategy.md, section 7.2). */

/** Treats: the first comes this long after the place opens (the Garden waits longer), then one every gap, ms. */
export const TREAT_FIRST_MS = { garden: 20_000, other: 10_000 } as const;
export const TREAT_GAP_MS = { min: 18_000, max: 30_000 } as const;
/** Menace (a thief, a Dry-ling, Sir Blowdry): never two at once, and each starts 25 to 40 s after the last one ended or began. */
export const MENACE_GAP_MS = { min: 25_000, max: 40_000 } as const;
/** The first menace never comes before the place has been played this long, ms. */
export const MENACE_FIRST_MS = 25_000;
/** The Garden's first thief waits for this many musicians on stage. */
export const GARDEN_THIEF_SEATS = 6;
/** The place index from which Dry-lings (and Sir Blowdry) come; the Garden is 0. */
export const DRYLING_FROM_PLACE = 1;
/** Chance a menace is a small Dry-ling rather than a thief, from `DRYLING_FROM_PLACE`. */
export const DRYLING_SHARE = 0.5;
