/**
 * The first launchers are handed over, not bought (docs/PFT_PASS_PLAN_2026-12-24.md bet B, package P3).
 * On build 24b 73% of plays bought a first launcher and only 11% a second: the second waited 30 s
 * after the first, then on a buy card nobody tapped, then on the villain's fight, and a casual player's
 * own gold never reached it in between. So launchers 2 to 6 (ladder rungs 1 to 5) come from milestones:
 * a padlock broken or a villain beaten tops the bank up to the next one's price, and the full bar opens
 * by itself at the next quiet moment with no card, at most one hand-over every `gapMs`. From launcher 7 the shop is as before (gold, the 30 s gap, the
 * buy card).
 */

export const HANDOVER = {
  /** The last ladder rung handed over (rung 5 = the sixth launcher owned, the starter counted). */
  lastRung: 5,
  /**
   * At most one hand-over this often, ms of play, and never while a villain is out (his fall hands
   * the next one over as the next world opens). Every milestone tops the bar up; the launcher comes
   * out once the gap has passed. At 18 s they came every 20 s in the model, too fast to take in.
   */
  gapMs: 25000,
} as const;
