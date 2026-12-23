/**
 * Every number of the launcher shop's look and moment (the owner, 2026-12-23: kids grind gold to unlock
 * the next weapon). The next launcher sits under the hearts as a picture in a ring of its rarity's colour
 * with a gold bar beside it that the flying coins fill; full, it is bought at the next quiet moment and
 * shown. No words anywhere. Prices are in `launcherEconomy.data.ts`.
 */

/** The bar and the picture, logical px; upright they are a little smaller. */
export const BAR = {
  /** The picture's ring: its radius and the width of its rarity rim. */
  ringR: { landscape: 40, portrait: 38 },
  rimPx: 6,
  /** The bar: its length and thickness, the gap to the ring, and the frame's width. */
  barW: { landscape: 150, portrait: 128 },
  barH: 22,
  gapPx: 10,
  framePx: 4,
  /** Off the view's right edge, and under the hearts' row (`HeartHud`: 22 px down, 40 or 44 tall). */
  rightPx: 22,
  heartsBottom: { landscape: 62, portrait: 66 },
  belowHeartsPx: 14,
  /** Kept this far from the boss's bar (it would cross it upright, so there it sits under it). */
  bossGapPx: 12,
  /** Over the world and its creatures, under the hearts (71) and the big shout (72). */
  depth: 69,
  /** The launcher is a shadow until the bar is this full, then it shows in its colours. */
  silhouetteUntil: 0.75,
  /** The picture fills this share of the ring's width. */
  pictureShare: 1.45,
  /** A coin landing swells the bar by this much, settling over `popMs`. */
  pop: 0.12,
  popMs: 220,
  /** It steps aside (and back) over this long, ms. */
  fadeMs: 300,
  /** Full: it pulses this fast and this much. */
  fullHz: 2.2,
  fullPulse: 0.1,
} as const;

/** The purchase: when a full bar is spent, and how the moment is shaped. */
export const BUY = {
  /** A full bar waits for a quiet moment: no splash for this long (a chain has ended), at most `waitMaxMs`. */
  quietMs: 700,
  waitMaxMs: 2600,
  /** The coins that pour out of the counter into the picture, and when the launcher bursts out of it, ms. */
  pourCoins: 12,
  burstAtMs: 480,
  /** The gold is written to the save at most this often while it changes, ms. */
  saveEveryMs: 4000,
} as const;
