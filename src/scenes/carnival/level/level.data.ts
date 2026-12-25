/**
 * LEVEL (docs/UPLIFT_2026-12-25.md, bet 2): a bar at the top filled by the player's own pops, a level
 * that lives for the whole session, and at each level-up a power-up that stays and a wash that clears
 * the wall. Every number is here; `LEVEL_ON = false` gives the game as it was (the power tiers ride on
 * the chain again, nothing is drawn, nothing is counted).
 */

/** The kill switch. */
export const LEVEL_ON = true;

/**
 * The curve, set on a casual scripted player (a throw each 1.2 s, 65% on target, about 1.85 pops a
 * landed throw on SWARM's acceptance-floor wall: about one pop a second of play, the first few seconds
 * of the cold open giving none). Judgement, not measurement: the boss fights give few pops, so a real
 * player lags this a little.
 */
export const LEVEL_CURVE = {
  /** Pops a second the casual player makes once the waves have begun. */
  popsPerS: 1,
  /** Seconds at the start of a session with nothing to pop (the cold open). */
  openS: 3,
  /**
   * The second of play each level is reached at (level 2 first) by that player. Chosen so that level 2
   * comes by 8 s, 3 by 18 s, 4 by 30 s, 6 by 75 s and 9 by 180 s, and so that at 175 to 185 s and at
   * 235 to 245 s the bar is at least 70% full (levels 9 to 10 take 42 s, 11 to 12 take 38 s).
   */
  reachS: [7, 17, 29, 44, 66, 90, 116, 145, 187, 208, 246] as readonly number[],
  /** Past the table: each level takes this long more than the last one, growing by `growth`. */
  afterS: 42,
  growth: 1.1,
} as const;

/** What a level-up gives, kept for the session (the icon at the bar's end shows the next one). */
export type LevelGift = 'size' | 'reload' | 'pierce' | 'ricochet' | 'reach';

/** The two or three words the level-up banner shows under "LEVEL n" for what the level gave. */
export const GIFT_NAME: Readonly<Record<LevelGift, string>> = {
  size: 'BIGGER SPLASH',
  reload: 'FASTER THROW',
  pierce: 'PIERCING SHOT',
  ricochet: 'BOUNCY SHOT',
  reach: 'LONGER CHAIN',
};

/** The bar's fill while a level-up is earned and waiting for an open stage (Mint Green: ready, not lost). */
export const WAITING_TINT = 0x7fd9a8;

/** The power held at a level: bolt size, reload and hold-fire interval, pass-through, ricochet, chain reach and cap. */
export interface LevelPower {
  readonly size: number;
  readonly reload: number;
  readonly pierce: number;
  readonly ricochet: boolean;
  readonly reachMul: number;
  readonly capBonus: number;
}

export const LEVEL_ONE: LevelPower = {
  size: 1,
  reload: 1,
  pierce: 0,
  ricochet: false,
  reachMul: 1,
  capBonus: 0,
};

/** Levels 2 to 8, as the plan's table: each row is what that level-up changes. */
export const LEVEL_STEPS: readonly {
  readonly gift: LevelGift;
  readonly set: Partial<LevelPower>;
}[] = [
  { gift: 'size', set: { size: 1.3 } },
  { gift: 'reload', set: { reload: 0.85 } },
  { gift: 'pierce', set: { pierce: 1 } },
  { gift: 'size', set: { size: 1.6, reachMul: 1.15 } },
  { gift: 'reload', set: { reload: 0.72 } },
  { gift: 'ricochet', set: { ricochet: true } },
  { gift: 'size', set: { size: 1.9, capBonus: 1 } },
];

/** From level 9: reload, reach and size by turns, in small steps, to their caps. */
export const LEVEL_LATE = {
  cycle: ['reload', 'reach', 'size'] as readonly LevelGift[],
  reloadStep: 0.04,
  reachStep: 0.1,
  sizeStep: 0.25,
  reloadMin: 0.6,
  reachMax: 1.45,
  sizeMax: 2.4,
} as const;

/** The chain still lifts the power above the level's floor for a moment, from this power tier (`POWER_TIERS`). */
export const CHAIN_LIFT_FROM_TIER = 2;

/** A fuller wall for a stronger splash: the wave quota times `1 + perLevel x (level - 1)`, at most `max`. */
export const LEVEL_QUOTA = { perLevel: 0.06, max: 1.6 } as const;

/** Feeding the bar. */
export const LEVEL_FEED = {
  /** A pop counts only this long after one of the player's own throws, ms (an idle lure's shot never does). */
  ownWindowMs: 3000,
  /** After a level-up's wash starts, pops do not count for this long, ms (the wash is a gift, not a feed). */
  washQuietMs: 1200,
} as const;

/** The level-up moment. */
export const LEVEL_UP = {
  /** How long the moment lasts, ms (play goes on through it). */
  ms: 1200,
  /** Two level-ups owed are never closer than this, ms. */
  gapMs: 1600,
  /** The word on the stage (a number is all a non-English player needs). */
  word: 'LEVEL',
  colour: '#FFC93C',
  /** The bar swells by this much. */
  pop: 1.35,
  /** Sparks from the bar (none in light mode). */
  sparks: 10,
  sparkPx: 70,
} as const;

/**
 * The bar at the top centre, between the pause button (and the Line-Up badge) and the hearts; logical
 * px. Narrower if the room between them is less.
 */
export const LEVEL_BAR = {
  w: { landscape: 300, portrait: 200 },
  h: { landscape: 30, portrait: 32 },
  /** Its top under the view's top, sideways (upright it stands a row lower: `levelLayout.ts`). */
  topPx: { landscape: 22 },
  /** Air kept off its neighbours. */
  airPx: 14,
  /** The "LV n" plate's width at the bar's left, and the icon's circle at its right. */
  plateW: 64,
  iconR: 20,
  depth: 60,
} as const;
