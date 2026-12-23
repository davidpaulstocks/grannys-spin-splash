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

/** A notch on the bar: a share of the price, in percent. */
export type NotchStep = 25 | 50 | 75 | 90;

/**
 * Saving up you can see (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.1 to 3.3): the launcher's picture
 * colours in from the bottom as the gold rises; three notches mark the bar; as the gold first passes
 * each (and 90%) the bar and the ring swell once, glints fly from the notch and the ring's glow steps
 * up. Each pulses once a launcher; never while the stage is taken or the bar has stepped aside.
 */
export const MILESTONE = {
  /** The shares that pulse, low to high, and the ones marked on the bar's frame. */
  steps: [25, 50, 75, 90] as readonly NotchStep[],
  marks: [25, 50, 75] as readonly NotchStep[],
  /** A mark's width, px. */
  markPx: 3,
  /** The pulse: the ring and the bar swell by this much and settle over `swellMs`. */
  swell: 0.12,
  swellMs: 220,
  /** Two notches passed at once pulse this far apart, low to high, ms. */
  gapMs: 120,
  /** Nothing pulses this soon after the next launcher changes (a purchase), ms. */
  afterChangeMs: 600,
  /** The ring's glow at rest, then from each notch passed (READY keeps its own pulse). */
  glow: [0.12, 0.2, 0.3, 0.42, 0.55] as readonly number[],
  /** Glints from the notch (half on a low-power device): how many, how fast (px a second), how big. */
  glints: 6,
  glintSpeed: 160,
  glintSize: 1.1,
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
