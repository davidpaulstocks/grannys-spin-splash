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
  /** Gold a second from splashing creatures (skill gold). */
  readonly goldPerS: number;
  /** Seconds a world takes. */
  readonly worldS: number;
}

export const PLAYERS: Readonly<Record<Player, PlayerModel>> = {
  child: { goldPerS: 12, worldS: 150 },
  casual: { goldPerS: 32, worldS: 120 },
  competent: { goldPerS: 100, worldS: 100 },
};

/** The casual player's skill gold a second: one "casual-second" (G in the spec). */
export const CASUAL_SECOND = PLAYERS.casual.goldPerS;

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
