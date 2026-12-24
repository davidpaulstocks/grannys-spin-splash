/**
 * The unlock moment's numbers that the start-up code reads: the shop's READY gate (`ReadyGate.ts`) and
 * the purse's roll-down through a spend (`purse/ShopPurse.ts`). Kept apart from `unlock.data.ts`, which
 * re-exports them, so the rest of the moment's numbers arrive with it in the late chunk (`late/`).
 */

/** When a full bar opens (`readyOpens`). */
export const READY = {
  /** A shot must land at least this long after READY began, ms. */
  minMs: 400,
  /** ... and this long after a padlock's or villain's gold burst, so the coins are seen to arrive first, ms. */
  afterBurstMs: 900,
  /** With nothing solid on the wall it opens from the pouch this long after READY began, ms. */
  emptyMs: 900,
  /** With no shot landing it opens from the pouch this long after READY began (today's `BUY.waitMaxMs`), ms. */
  waitMaxMs: 2600,
  /** A landing still opens the prize this long after it came (a hit-stop it caused may hold the stage), ms. */
  freshMs: 1200,
  /** While something has the stage the glow drops to this share of its strength. */
  dimShare: 0.4,
} as const;

/**
 * SPEND, the beat before the reveal (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md; the owner: "saving up and
 * splurging on this big, elaborate, outrageous present you're buying for yourself"). From the landing
 * that opens the prize (t0, real ms): a wrapped present drops in where it will be held up, its price on
 * a gold tag; a gold shower pours from the purse into it while the purse rolls down and the bar drains;
 * the tag is stamped paid; the present bursts open and the launcher springs out (REVEAL).
 */
export const SPEND = {
  /** The present drops in with a bounce over this long, from this far above, at this share of the held width. */
  dropMs: 200,
  dropPx: 140,
  widthShare: 0.86,
  /** The shower: the first piece leaves, the last arrives; each flies this long along an arc this high. */
  showerFromMs: 60,
  showerToMs: 500,
  flyMs: 220,
  arcPx: 90,
  /** Pieces by price: under a million coins only; from a million gold bars too; from a billion small bags too. */
  pieces: {
    small: { coins: 14, bars: 0, bags: 0 },
    million: { coins: 10, bars: 5, bags: 0 },
    billion: { coins: 8, bars: 4, bags: 3 },
    lowPower: 8,
  },
  /** Each arrival jiggles the present and swells it this much (it settles over `jiggleMs`). */
  swellPerPiece: 0.02,
  jiggleMs: 120,
  /** The purse rolls down and the bar drains over the shower. */
  rollFromMs: 60,
  rollMs: 440,
  /** The tag reads 0 and is stamped paid; the stamp's squash and spring, ms. */
  paidMs: 520,
  stampMs: 160,
  /** REVEAL: the present bursts and the launcher springs out (0.6 to 1.12 to 1 over `springMs`). */
  revealMs: 550,
  springFrom: 0.6,
  springPeak: 1.12,
  springMs: 280,
  /** The burst: paper shards, confetti, the lid's and the bow's flight, the tag's flight to the top. */
  shards: 6,
  confetti: 30,
  lidFlyMs: 700,
  tagFlyMs: 800,
  /** The tag under the present is this much bigger than the HUD's. */
  tagScale: 1.4,
  /** The "-price" out of the purse: it rises this far and is gone after `minusMs`; tilted. */
  minusRisePx: 30,
  minusMs: 900,
  tilt: (-8 * Math.PI) / 180,
  /** The present's depth: with the picture held up (61). */
  depth: 61,
} as const;
