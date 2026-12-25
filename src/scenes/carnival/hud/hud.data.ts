/**
 * Every number of the Carnival's in-play HUD (the owner, 2026-12-23, on his phone: "The HUD at the top
 * is quite hard to understand and too much going on there"). Three groups and nothing else, each with
 * room around it, no words:
 *
 * - top left, the GOAL: the caged singer and its padlocks (`cageLayout.homeSpot`);
 * - top right, the LIVES: the hearts (`HeartHud`), exactly as many slots as hearts can be held;
 * - under the hearts, the REWARD: the next launcher in its rarity's ring and the gold bar the coins
 *   fill (`NextLauncherBar`), and under them the MONEY: a coin, the gold held and "/ price" (the owner,
 *   2026-12-23: "It needs to be so much more obvious what's going on with the economy"; the old "N/90"
 *   pill there was read as progress toward the next launcher, so the only number by the ring is money).
 *   The way into the Line-Up is a small card icon to the left of the hearts, with no number.
 *
 * The journey rail is off in play (`?arm=rail:on` brings it back); the boss bar keeps its look and,
 * upright, takes the launcher's place beside the cage while a villain is out (the launcher steps aside).
 * Sizes are logical px; `portrait` is an upright screen.
 */

export const HUD = {
  /** The groups start this far under the view's top: upright, clear of a phone's notch and the browser's bar. */
  topPx: { landscape: 20, portrait: 56 },
  /** Off the view's left and right edges. */
  sidePx: 24,
  /** The hearts: their size, the gap between them, and the slots always shown (a fourth only while it is full). */
  hearts: { sizePx: { landscape: 60, portrait: 76 }, gapPx: 10, shown: 3 },
  /**
   * The caged singer: its height at rest, and the column kept for it from the view's left edge (after
   * `sidePx`): wide enough for the cage swollen while a padlock is lit and for the ring of dots round its
   * first padlock (`hudLayout.cageGroupRect`, checked by `tests/unit/hudLayout.test.ts`).
   */
  cage: {
    h: { landscape: 165, portrait: 180 },
    columnPx: 200,
    dropPx: { landscape: 52, portrait: 106 },
  },
  /** The next launcher: its ring's radius, the gold bar beside it (length, thickness, gap) and the air under the hearts. */
  launcher: {
    ringR: { landscape: 46, portrait: 48 },
    barW: { landscape: 176, portrait: 176 },
    barH: 30,
    gapPx: 12,
    belowHeartsPx: 16,
  },
  /**
   * The money row under the bar and the ring: the money bag and the gold held under the bar, the price
   * tag under the ring (`purse/purse.data.ts` for their looks). Its height, the air above it, and how far
   * the bulging bag may reach left of the bar.
   */
  purse: { h: 58, abovePx: 8, bagReachPx: 8 },
  /**
   * The Line-Up badge (the launcher she holds, cards fanned behind; `lineup/pip/`), beside the pause
   * button (right of the cage's column where the cage hangs under the pause, sideways): its press zone
   * (a finger's, 96 or more), its face's diameter and the gap.
   */
  collection: {
    zonePx: { landscape: 96, portrait: 96 },
    facePx: { landscape: 70, portrait: 84 },
    gapPx: 12,
    /**
     * Shown in play? Off since 2026-12-25 (the owner could not tell what it was for: "two cards sat
     * behind an icon in the middle, one red, one blue"); its row then goes to the level meter upright.
     */
    inPlay: false,
  },
  /**
   * The pause button, tucked into the view's top-left corner (the owner, 2026-12-23: a 7-year-old tapping
   * near the top for the enemies pressed it by mistake). A small round face (36 CSS px or more) in a
   * press zone of about 52 CSS px, `marginPx` off the view's left edge and `topPx` under its top (upright:
   * under the notch). It pauses only on a HOLD (`pauseHold.ts`). The cage group sits under it (`cage.dropPx`).
   */
  pause: {
    sizePx: { landscape: 38, portrait: 74 },
    topPx: { landscape: 8, portrait: 56 },
    zonePx: { landscape: 52, portrait: 96 },
    marginPx: { landscape: 10, portrait: 16 },
  },
  /** Air between the cage's column and the boss bar, and between the hearts and the boss's name (upright). */
  bossGapPx: 28,
} as const;
