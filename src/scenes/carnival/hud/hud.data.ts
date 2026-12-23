/**
 * Every number of the Carnival's in-play HUD (the owner, 2026-12-23, on his phone: "The HUD at the top
 * is quite hard to understand and too much going on there"). Three groups and nothing else, each with
 * room around it, no words:
 *
 * - top left, the GOAL: the caged singer and its padlocks (`cageLayout.homeSpot`);
 * - top right, the LIVES: the hearts (`HeartHud`), exactly as many slots as hearts can be held;
 * - under the hearts, the REWARD: the next launcher in its rarity's ring and the gold bar the coins
 *   fill (`NextLauncherBar`). The gold bar is the coin feedback: there is no coin counter in play.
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
    barW: { landscape: 160, portrait: 176 },
    barH: 30,
    gapPx: 12,
    belowHeartsPx: 16,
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
