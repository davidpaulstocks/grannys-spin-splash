/**
 * Every number of the launcher shop's look and moment (the owner, 2026-12-23: kids grind gold to unlock
 * the next weapon). The next launcher sits under the hearts as a picture in a ring of its rarity's colour
 * with a gold bar beside it that the flying coins fill; full, it is bought at the next quiet moment and
 * shown. No words anywhere. Prices are in `launcherEconomy.data.ts`.
 */

/** The bar and the picture (where they sit and how big: `hud/hud.data.ts`, `HUD.launcher`). */
export const BAR = {
  /** The width of the ring's rarity rim and of the bar's frame. */
  rimPx: 6,
  framePx: 4,
  /** Over the world and its creatures, under the hearts (71) and the big shout (72). */
  depth: 69,
  /** The launcher is a shadow until the bar is this full, then it shows in its colours. */
  silhouetteUntil: 0.75,
  /** The picture fills this share of the ring's width. */
  pictureShare: 1.45,
  /** A coin landing swells the bar by this much, settling over `popMs`. */
  pop: 0.12,
  popMs: 220,
  /** A gain landing (every paying hit): the bump it gives (a share of `pop`'s) and how long the edge's flash lasts, ms. */
  tickPop: 0.7,
  /** Any gold at all shows at least this share of the bar (the rounded cap of the gold). */
  minFill: 0.05,
  tickMs: 420,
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
  /** Never within this long of the last purchase (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md 9.5), ms. */
  minGapMs: 30000,
  /** The coins that pour out of the counter into the picture, and when the launcher bursts out of it, ms. */
  pourCoins: 12,
  burstAtMs: 480,
  /** The gold is written to the save at most this often while it changes, ms. */
  saveEveryMs: 4000,
} as const;
