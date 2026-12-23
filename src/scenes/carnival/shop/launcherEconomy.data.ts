/**
 * The Carnival's launcher economy (the owner, 2026-12-23: "kids grind gold to unlock the next weapon"):
 * how much gold a player earns, when padlocks pay their bursts, and the pace the prices are set for.
 * Income was measured on 23 December with a driven player in headless Chrome at 1280x720 (the mouse's
 * point scheme, four minutes each, on the build before this economy, whose padlocks still handed
 * launchers over): a competent one throwing about every 0.65 s with a small aim error and going for
 * every lit padlock (the Garden won at 50 s, about 58 gold a second there, 70 to 75 in the Kitchen and
 * the Workshop with three launchers a world in hand), a casual one about every 1.35 s, less accurate,
 * slower to the padlocks (the Garden won at 70 s, about 30 gold a second; 46 to 65 later). The model
 * below is set under those (no free launchers now, so less in hand). Gold here is the counter's own,
 * after the sideways pay share: the same prices hold upright, where `LANDSCAPE_PAY` was measured to make
 * a sling player's income match (a code-driven player upright, not slowed by the sling, earned twice).
 */

export type Player = 'competent' | 'casual' | 'middle';

/** A player as the model sees them. */
export interface PlayerModel {
  /** Gold a second from splashing creatures in the first world, holding the starter. */
  readonly goldPerS: number;
  /** Each later world pays this share more a second (bigger casts, bigger creatures). */
  readonly perWorld: number;
  /** Seconds a world takes (the first), and how much longer each later one is. */
  readonly worldS: number;
  readonly worldGrowth: number;
  /** When the padlocks break, seconds into a world (the third is the cage's climax, after the boss). */
  readonly padlocksAtS: readonly number[];
}

export const PLAYERS: Readonly<Record<Player, PlayerModel>> = {
  competent: {
    goldPerS: 45,
    perWorld: 0.04,
    worldS: 55,
    worldGrowth: 0.08,
    padlocksAtS: [12, 28, 50],
  },
  casual: {
    goldPerS: 30,
    perWorld: 0.04,
    worldS: 85,
    worldGrowth: 0.08,
    padlocksAtS: [35, 55, 80],
  },
  // The player the prices are set for: between the two.
  middle: {
    goldPerS: 37,
    perWorld: 0.04,
    worldS: 70,
    worldGrowth: 0.08,
    padlocksAtS: [22, 42, 64],
  },
};

/** Each launcher up the ladder earns this share more a second (more bombs, a wider splash). */
export const RUNG_INCOME = 0.06;

/** A padlock bursts into this share of the next launcher's price in gold (three a world). */
export const PADLOCK_SHARE = 0.15;

/** The coins a padlock's burst throws to the bar (however much gold it is). */
export const PADLOCK_COINS = 14;

/**
 * The pace the prices are set for (for the middle player): the first launcher this soon, then one
 * every `earlyGapS` for the first `earlyRungs`, then each gap this share longer than the one before.
 */
export const PACE = {
  firstS: 48,
  earlyGapS: 65,
  earlyRungs: 8,
  laterGrowth: 0.035,
  /** A full bar is bought within this long (it waits for a quiet moment). */
  buyDelayS: 1,
} as const;

/** Prices are kept to this many significant figures. */
export const PRICE_DIGITS = 2;

/**
 * Upright, every price is this many times the sideways one. The counter's gold is scaled by
 * `LANDSCAPE_PAY` (0.4 sideways), set when sideways play threw far more creatures; on 23 December the
 * same driven player earned about 2.4 times the counter's gold upright as sideways over the first
 * 30 s (6,600 against 2,770; a touch player pulling the sling at random earned as much), so the bar
 * fills at the same pace either way. The price is never shown (the bar is a picture), so nothing reads
 * oddly; only a phone turned in the middle of a world sees its bar's fill change.
 */
export const PORTRAIT_PRICE = 2.4;
