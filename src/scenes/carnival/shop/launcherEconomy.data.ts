/**
 * The Carnival's launcher economy (the owner, 2026-12-23: "kids grind gold to unlock the next weapon";
 * the pacing spec of docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 9, approved the same day).
 * Everything is stated in seconds of play: a launcher costs what the casual player earns in the time
 * it is due, padlocks and villains pay milestone bursts so a slow player is carried, and in the first
 * world the three padlocks top the bank up so every player who clears the Garden owns four launchers.
 *
 * The three players are the spec's assumptions (section 9.2), to be measured from the next playtest's
 * data files before a price is fixed for good. On 23 December a driven player in headless Chrome earned
 * about 58 gold a second in the Garden throwing every 0.65 s (between casual and competent here) and
 * about 30 throwing every 1.35 s. Gold here is the counter's own, after the sideways pay share; upright,
 * where the counter gets about 2.4 times the gold, prices and bursts are 2.4 times as big (`PORTRAIT_PRICE`).
 */

export type Player = 'child' | 'casual' | 'competent';

/** A player as the model sees them. */
export interface PlayerModel {
  /** Gold a second from splashing creatures (skill gold), with the starter in hand, as measured before every hit paid. */
  readonly goldPerS: number;
  /** Splashes a second that land on a creature: each also pays the hit's own coins (`hitpay/`). */
  readonly hitsPerS: number;
  /** Seconds a world takes (from the fourth world; prices are set from the casual one). */
  readonly worldS: number;
  /**
   * Seconds each of the first `OPENING_WORLDS` takes since build P2 (three short waves and a capped
   * boss): the in-Chrome casual gate run on 24 December met the Kitchen at 48 to 58 s and the
   * Workshop at 116 to 130 s, a world in about 60 to 70 s.
   */
  readonly openingS: number;
}

export const PLAYERS: Readonly<Record<Player, PlayerModel>> = {
  child: { goldPerS: 12, hitsPerS: 0.35, worldS: 150, openingS: 85 },
  casual: { goldPerS: 32, hitsPerS: 0.6, worldS: 120, openingS: 65 },
  competent: { goldPerS: 100, hitsPerS: 1.4, worldS: 100, openingS: 50 },
};

/** The Garden, the Kitchen and the Workshop are paced short (`PlayerModel.openingS`). */
export const OPENING_WORLDS = 3;

/**
 * What one landed splash adds through its own pay (`hitpay/hitPay.data.ts`) in the counter's sideways
 * gold with the starter in hand: the base and an average chain bonus, at the sideways pay share.
 */
export const HIT_PAY_MODEL = 1.6;

/** Gold a second `m` earns with the starter: its skill gold and its hits' own pay. */
export function incomeOf(m: PlayerModel): number {
  return m.goldPerS + m.hitsPerS * HIT_PAY_MODEL;
}

/** The casual player's skill gold a second: one "casual-second" (G in the spec). */
export const CASUAL_SECOND = incomeOf(PLAYERS.casual);

/** Milestone bursts, in casual-seconds: a padlock broken and a villain beaten. */
export const MILESTONE = { padlockS: 25, villainS: 30 } as const;

/** When in a world the padlocks break (the third is the cage's climax) and the villain is beaten, as shares of it. */
export const WORLD_BEATS = { padlocks: [0.23, 0.58, 0.96], villain: 0.9 } as const;

/** The casual player's whole income a second (skill and milestones), the R prices are set from. */
export const CASUAL_INCOME_PER_S =
  CASUAL_SECOND *
  (1 +
    (MILESTONE.padlockS * WORLD_BEATS.padlocks.length + MILESTONE.villainS) /
      PLAYERS.casual.worldS);

/**
 * The target curve (section 9.4), seconds of casual play before each purchase: purchases 1 to 3 are
 * the Garden's padlocks (scripted by the top-up), purchase 4 buys the first tier opener, 5 to 7 come
 * every 70 to 90 s, and from the eighth each is 3.5% longer than the last, never over five minutes.
 */
export const PACE = {
  scriptedS: [17, 27, 40],
  openerFirstS: 90,
  earlyS: [70, 80, 90],
  laterBaseS: 90,
  laterGrowth: 0.035,
  laterCapS: 300,
  /** A tier's first launcher costs this many times the curve (launcher 5's is in `openerFirstS`). */
  openerScale: 1.5,
  /** No purchase within this long of the last one (the reveal needs room), seconds. */
  minGapS: 30,
  /** The simulated player meets a natural stop (a wave cleared) at least this often, seconds. */
  stopEveryS: 15,
} as const;

/** The coins a burst throws to the bar (however much gold it is). */
export const PADLOCK_COINS = 14;
export const VILLAIN_COINS = 18;

/** Prices are kept to this many significant figures. */
export const PRICE_DIGITS = 2;

/**
 * Upright, every price and burst is this many times the sideways one: on 23 December the same driven
 * player earned about 2.4 times the counter's gold upright as sideways over the first 30 s (6,600
 * against 2,770), so the bar fills at the same pace either way. The price is never shown.
 */
export const PORTRAIT_PRICE = 2.4;

/**
 * Every launcher multiplies the gold it earns (owner, 2026-12-23: "really big numbers... 7,000 or
 * 500,000 or 1 million or 1 billion, that's big, exciting spending"), like the Show's ladder's coin
 * boosts: knots of [rung, multiple], rising geometrically between them (log-linear), so a hit pays a
 * coin or two at the start and tens of thousands at the top. Rung `n`'s price is the curve's price
 * times the multiple of rung `n - 1` (the one in hand while saving for it), and padlocks and villains
 * pay by the multiple in hand, so the seconds to each launcher are exactly what they were. Landmarks:
 * the first launcher about 1,000, the first tier opener about 7,000, mid-ladder about 500,000, rung 60
 * about 1,000,000, the titan tier from about 27,000,000 and the Macaron Blaster about 1,000,000,000.
 */
export const COIN_MULT_KNOTS: readonly (readonly [number, number])[] = [
  [0, 1],
  [3, 1.3],
  [13, 3],
  [24, 8],
  [44, 28],
  [59, 55],
  [79, 1000],
  [88, 37000],
  [89, 55000],
];

/** The economy the saved gold is in (`bank.ts`): 2 since the multiplied ladder (older gold is scaled up once), 3 since a world pays just enough (an older bank is cut once). */
export const CARNIVAL_ECONOMY = 3;
