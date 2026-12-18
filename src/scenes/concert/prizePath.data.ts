/** The prize path's numbers: every this-many steps is a big prize (a chest, maybe a blaster). */
export const PRIZE_EVERY = 5;
/** Steps drawn on the path at once: the current one with this many behind it and ahead of it. */
export const PATH_STEPS_BEHIND = 2;
export const PATH_STEPS_AHEAD = 7;

export interface PrizeContents {
  /** Coins in the chest. */
  readonly coins: number;
  /** A blaster from the ladder given with it, or null for coins alone. */
  readonly blasterId: string | null;
}

/** The big prizes in order: the first is paid at step 5, the second at step 10, and so on. Past the last, the last repeats. */
export const PRIZES: readonly PrizeContents[] = [
  { coins: 2_000, blasterId: 'slime_slinger' },
  { coins: 15_000, blasterId: null },
  { coins: 120_000, blasterId: 'thunder_soaker' },
  { coins: 900_000, blasterId: null },
  { coins: 6_000_000, blasterId: 'dragon_drencher' },
];
