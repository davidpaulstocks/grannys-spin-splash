/**
 * FIRST TEN SECONDS (the owner, 2026-12-25: "something big and rewarding happens immediately, no setup").
 * A first-ever player's first Garden opens straight into wave 1 (the villain's warning waits), the first
 * throws chain wide and pay a growing multiplier, the first level-up comes at about 4 s with a 6 s power
 * surge, wave 1 ends in a whole-wall wash, and only then does the villain snatch the singer. Every number
 * is here; `FIRST10_ON = false` gives the opening as it was (the cold open first).
 */

/** The kill switch. */
export const FIRST10_ON = true;

/** The only place it plays in, on a player's first-ever launch, once a page session. */
export const FIRST10_PLACE = 'garden';

export const FIRST10 = {
  /** The protected stretch, ms of the scene's clock: no rush bombs, launcher hand-over, stickers or clutter. */
  quietMs: 10000,
  /** The villain's warning starts this long after wave 1 is cleared (its wash has run), ms... */
  villainAfterClearMs: 0,
  /** ...and never later than this, whatever the player did (an idle player sees it too), ms. */
  villainLatestMs: 9200,
  /** Everything is back to normal by this time at the latest, ms (a safety net). */
  endMs: 16000,
  /** Wave 1 throws this many times its usual count (it must last into the surge and end in the WOW). */
  wave1QuotaMul: 1.5,
  /**
   * Wave 1 is kept going until `untilMs`: when its schedule is spent and fewer than `belowAlive` are left,
   * a fresh bunch of `burst` is thrown (at most one each `gapMs`), so the surge always has a crowd to hit.
   */
  refill: { untilMs: 7400, belowAlive: 5, burst: 5, gapMs: 700 },
  /** The first level-up waits until this time, ms (its moment then plays at once if earned). */
  levelAtMs: 4200,
  /** The level-up's own moment: the villain never arrives over it, ms. */
  levelMomentMs: 1300,
  /** The first throws are MEGA: their chains reach this much further and link this many more. */
  mega: { throws: 3, untilMs: 8500, reachMul: 2.2, capBonus: 3, graceMs: 1600 },
  /**
   * The power surge after the first level-up: the shot's power tier is held here (bigger bombs that pass
   * through and ricochet), chains reach further, for `ms`.
   */
  surge: { ms: 6000, tier: 3, reachMul: 1.7, capBonus: 2 },
  /** Escalating chain stamps: chains this long or longer, ended before `untilMs`, raise the multiplier. */
  stamp: {
    minLinks: 2,
    /** A chain counts as the player's own when it ends this soon after one of their throws, ms. */
    ownWindowMs: 2500,
    untilMs: 9000,
    maxMult: 6,
    /** Bonus gold for a stamped chain: links x this x the multiplier. */
    goldPerLink: 18,
    /** Coins thrown by a stamp: base plus per multiplier step, at most `max` (half in light mode). */
    coinsBase: 4,
    coinsPerStep: 2,
    coinsMax: 14,
    /** A chain this long or longer gets a hit-stop, ms. */
    bigLinks: 4,
    hitStopMs: 50,
    /** The stamp's life: pop in, hold, fly up and fade, ms. */
    inMs: 140,
    holdMs: 420,
    outMs: 260,
    /** Its size (a multiple of the display type) and how far above the chain's end it stands, px. */
    scale: 1.8,
    liftPx: 70,
    /** The "+N" count-up under it, ms. */
    countMs: 380,
  },
  /** The wave-clear WOW: when wave 1 has thrown everything and this few are left, the rest wash away at once. */
  wow: {
    aliveMax: 4,
    afterMs: 6200,
    /** A short slow-mo while it runs: its length, ms, and the world's speed. */
    slowMs: 520,
    slowScale: 0.35,
    /** Coins rained from the top as it runs (half in light mode). */
    rain: 16,
    rainGold: 120,
  },
} as const;
