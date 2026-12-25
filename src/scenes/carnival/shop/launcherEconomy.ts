/**
 * The launcher economy as pure rules (unit-tested, `tests/unit/launcherEconomy.test.ts`): what each
 * launcher up the catalogue's ladder costs, what padlocks and villains pay, and a simulated journey
 * for three players that says when each launcher is bought (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 9). Prices are generated from the casual player's income and the target curve, never typed
 * by hand: `price(n) = R x T(n) x opener(n) x M(n - 1)` to two figures, where `M` is the coin
 * multiple of the launcher in hand while saving (`coinMultiplier`, docs/CARNIVAL_HITS_CAP_2026-12-23.md
 * "Every hit pays"). The starter is free.
 */

import { RARITY_ORDER } from '../../../entities/gun/gun.types';
import { CARNIVAL_LADDER, isOpener, rowOf } from '../launchers/catalogRules';
import { buyGapMs, handoverDue } from './handover';
import { CHEST_ON } from '../chest/chest.data';
import { chestHolds, chestPadlockGold } from '../chest/chestRules';
import {
  CASUAL_INCOME_PER_S,
  CASUAL_SECOND,
  COIN_MULT_KNOTS,
  incomeOf,
  MILESTONE,
  PACE,
  PLAYERS,
  PORTRAIT_PRICE,
  PRICE_DIGITS,
  OPENING_WORLDS,
  WORLD_BEATS,
  type Player,
  type PlayerModel,
} from './launcherEconomy.data';

/** The ladder, lowest first (the starter is rung 0). */
export const LADDER: readonly string[] = CARNIVAL_LADDER;

/** `value` kept to `digits` significant figures. */
export function roundTo(value: number, digits = PRICE_DIGITS): number {
  if (!(value > 0)) return 0;
  const m = 10 ** (Math.floor(Math.log10(value)) - digits + 1);
  return Math.round(value / m) * m;
}

/** Seconds a player spends in a world. */
export function worldSeconds(player: Player): number {
  return PLAYERS[player].worldS;
}

/** The target seconds of casual play before purchase `n` (which buys rung `n`), its opener scale not applied. */
export function targetGapS(n: number): number {
  if (n <= 0) return 0;
  if (n <= PACE.scriptedS.length) return PACE.scriptedS[n - 1] ?? 0;
  if (n === PACE.scriptedS.length + 1) return PACE.openerFirstS;
  const early = n - PACE.scriptedS.length - 2;
  if (early < PACE.earlyS.length) return PACE.earlyS[early] ?? 0;
  const later = n - (PACE.scriptedS.length + 1 + PACE.earlyS.length);
  return Math.min(PACE.laterCapS, PACE.laterBaseS * (1 + PACE.laterGrowth) ** later);
}

/** The scale on rung `n`'s price: a tier opener costs half as much again (launcher 5's is in its gap already). */
function openerScale(rung: number, ladder: readonly string[]): number {
  const id = ladder[rung];
  const firstOpener = rung === PACE.scriptedS.length + 1;
  return id && isOpener(id) && !firstOpener ? PACE.openerScale : 1;
}

/** The coin multiple of the launcher on rung `rung` (1 for the starter): log-linear between `COIN_MULT_KNOTS`. */
export function coinMultiplier(rung: number): number {
  const k = COIN_MULT_KNOTS;
  const first = k[0] as readonly [number, number];
  const last = k[k.length - 1] as readonly [number, number];
  if (rung <= first[0]) return first[1];
  if (rung >= last[0]) return last[1];
  for (let i = 1; i < k.length; i++) {
    const [r1, m1] = k[i] as readonly [number, number];
    if (rung > r1) continue;
    const [r0, m0] = k[i - 1] as readonly [number, number];
    return m0 * (m1 / m0) ** ((rung - r0) / (r1 - r0));
  }
  return last[1];
}

/** The coin multiple of launcher `id` (1 for the starter, or a launcher not on the ladder). */
export function coinMultiplierOf(id: string): number {
  return coinMultiplier(Math.max(0, LADDER.indexOf(id)));
}

/** Every launcher's price, rung 0 (free) to the ladder's top. */
export function derivePrices(
  ladder: readonly string[] = LADDER,
  mulOf: (rung: number) => number = coinMultiplier,
): number[] {
  return ladder.map((_, rung) =>
    rung === 0
      ? 0
      : roundTo(
          CASUAL_INCOME_PER_S * targetGapS(rung) * openerScale(rung, ladder) * mulOf(rung - 1),
        ),
  );
}

let memo: number[] | null = null;
/** The prices, worked out once. */
export function launcherPrices(): readonly number[] {
  memo ??= derivePrices();
  return memo;
}

/** What launcher `id` costs (0 for the starter, or a launcher not on the ladder), upright when `portrait`. */
export function priceOf(id: string, portrait = false): number {
  const rung = LADDER.indexOf(id);
  const base = rung <= 0 ? 0 : (launcherPrices()[rung] ?? 0);
  return portrait ? roundTo(base * PORTRAIT_PRICE) : base;
}

/** A milestone burst of `casualS` casual-seconds, upright when `portrait`, at coin multiple `mul`. */
function milestoneGold(casualS: number, portrait: boolean, mul = 1): number {
  return Math.round(casualS * CASUAL_SECOND * (portrait ? PORTRAIT_PRICE : 1) * mul);
}

/** What a padlock's burst pays: the milestone, and in the first world enough to buy the next launcher. */
export interface BurstAsk {
  /** The next launcher (null when every one is owned: nothing is paid). */
  readonly next: string | null;
  /** The gold already held. */
  readonly gold: number;
  /** 0 for the first world (the Garden). */
  readonly world: number;
  readonly portrait: boolean;
  /** The coin multiple of the launcher in hand (1 when not given). */
  readonly mul?: number;
  /**
   * Shots the player fired themselves this round (the idle lure's is not one; counted when given).
   * A padlock a clock-ended wave lit while nobody played still breaks, but pays nothing: an idle tab
   * must not grow rich (2026-12-24: 824 sideways, 1,978 upright a padlock with no input at all).
   */
  readonly ownShots?: number;
  /** Ms of play since the last purchase (none yet, or not given: Infinity): a hand-over keeps its gap. */
  readonly sinceBuyMs?: number;
  /** Which padlock this is (0, 1, 2): in a chest place it lifts the bar to its share (`chest/`). */
  readonly lock?: number;
  /** The chest package's switch (default `CHEST_ON`; the tests of 25b's rule pass false). */
  readonly chest?: boolean;
}

/** `milestone`, or enough to buy `a.next` when a milestone hands it over now (`handover.ts`). */
function withHandover(a: BurstAsk, milestone: number): number {
  if (!a.next || !handoverDue(a.next)) return milestone;
  return Math.max(milestone, priceOf(a.next, a.portrait) - Math.floor(a.gold));
}

/**
 * The gold a padlock's burst pays (section 9.3, 9.4): the milestone, topped up to the next price when
 * it hands launchers 2 to 6 over (in any world, the gap kept), and nothing for an idle tab.
 */
export function padlockGold(a: BurstAsk): number {
  if (!a.next || (a.ownShots !== undefined && a.ownShots <= 0)) return 0;
  const milestone = milestoneGold(MILESTONE.padlockS, a.portrait, a.mul ?? 1);
  if (chestHolds(a.world, a.next, a.chest ?? CHEST_ON))
    return chestPadlockGold(a.lock ?? 0, a.gold, priceOf(a.next, a.portrait), milestone);
  return withHandover(a, milestone);
}

/** The gold a villain beaten pays at coin multiple `mul` (none when every launcher is owned). */
export function villainGold(next: string | null, portrait = false, mul = 1): number {
  return next ? milestoneGold(MILESTONE.villainS, portrait, mul) : 0;
}

/** A villain's fall as the shop pays it: his gold, topped up to the next price when it hands one over. */
export function villainBurst(a: BurstAsk): number {
  if (!a.next) return 0;
  return withHandover(a, villainGold(a.next, a.portrait, a.mul ?? 1));
}

/** A launcher's rarity rank (its tier): 0 common, 1 rare, up to 8 ultimate. */
export function rarityRank(id: string): number {
  const row = rowOf(id);
  return row ? Math.max(0, RARITY_ORDER.indexOf(row.rarity)) : 0;
}

/** A launcher's weight for the hits' sound, 0 (the starter) to 1 (the ladder's top). */
export function launcherPower(id: string): number {
  const rung = LADDER.indexOf(id);
  return rung <= 0 ? 0 : Math.min(1, rung / Math.max(1, LADDER.length - 1));
}

/** One purchase in a simulated journey: which rung, at what second, in which world. */
export interface Buy {
  readonly rung: number;
  readonly atS: number;
  readonly world: number;
}

/**
 * When `player` buys each launcher in `seconds` of play, starting with the starter and no gold: skill
 * gold and the hits' own pay every second times the coin multiple of the launcher in hand, the padlocks' and villain's bursts at their beats, and a purchase only at a natural
 * stop (a padlock, the villain, a wave cleared), one a stop and never within `minGapS` of the last.
 */
export function simulateJourney(
  player: Player,
  seconds: number,
  prices = launcherPrices(),
  mulOf: (rung: number) => number = coinMultiplier,
  chest: boolean = CHEST_ON,
): Buy[] {
  const p = PLAYERS[player];
  const buys: Buy[] = [];
  let gold = 0;
  let rung = 0;
  let last = -Infinity;
  for (let t = 0; t < seconds && rung + 1 < prices.length; t++) {
    const { world, inW, worldS } = worldAt(p, t);
    const padlockAt = WORLD_BEATS.padlocks.map((f) => Math.floor(f * worldS));
    const villainAt = Math.floor(WORLD_BEATS.villain * worldS);
    const mul = mulOf(rung);
    gold += incomeOf(p) * mul;
    let stop = inW % PACE.stopEveryS === 0;
    const next = LADDER[rung + 1] ?? null;
    const sinceBuyMs = (t - last) * 1000;
    const ask = { next, gold, world, portrait: false, mul, sinceBuyMs, chest };
    padlockAt.forEach((at, lock) => {
      if (inW !== at) return;
      gold += padlockGold({ ...ask, gold, lock });
      stop = true;
    });
    if (inW === villainAt) {
      gold += villainBurst({ ...ask, gold });
      stop = true;
    }
    const price = prices[rung + 1] ?? Infinity;
    // In a chest place the launcher comes out of the villain's chest, at his fall and only then.
    if (chestHolds(world, next, chest) && inW !== villainAt) continue;
    if (!stop || gold < price || sinceBuyMs < buyGapMs(next)) continue;
    gold -= price;
    rung++;
    last = t;
    buys.push({ rung, atS: t, world });
  }
  return buys;
}

/**
 * Which world second `t` falls in for `p`: the first `OPENING_WORLDS` take `openingS` each (build P2's
 * paces: short Garden, Kitchen and Workshop rounds), the rest `worldS`.
 */
function worldAt(p: PlayerModel, t: number): { world: number; inW: number; worldS: number } {
  const openingEnd = OPENING_WORLDS * p.openingS;
  if (t < openingEnd) {
    const world = Math.floor(t / p.openingS);
    return { world, inW: t - world * p.openingS, worldS: p.openingS };
  }
  const later = t - openingEnd;
  const k = Math.floor(later / p.worldS);
  return { world: OPENING_WORLDS + k, inW: later - k * p.worldS, worldS: p.worldS };
}

/** How many launchers `buys` leaves a player owning after `seconds` (the starter counted). */
export function ownedAfter(buys: readonly Buy[], seconds: number): number {
  return 1 + buys.filter((b) => b.atS < seconds).length;
}
