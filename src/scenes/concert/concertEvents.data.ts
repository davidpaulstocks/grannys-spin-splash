/** Every number of the Concert's treats (reports/Breakthrough strategy.md, section 7.2). */

/** Treats: the first comes this long after the place opens (the Garden waits longer), then one every gap, ms. */
export const TREAT_FIRST_MS = { garden: 20_000, other: 10_000 } as const;
export const TREAT_GAP_MS = { min: 18_000, max: 30_000 } as const;
