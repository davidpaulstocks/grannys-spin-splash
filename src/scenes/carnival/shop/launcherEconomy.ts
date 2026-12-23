/**
 * The launcher economy as pure rules (unit-tested, `tests/unit/launcherEconomy.test.ts`): what each
 * launcher up the ladder costs, what a player earns, and a simulated journey that says when each one is
 * bought. The prices are worked out from the pace (`PACE`) for the middle player: launcher `r` costs the
 * gold that player earns between buying launcher `r - 1` and the moment `r` is due, the padlocks'
 * bursts counted in. The starter is free.
 */

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { RARITY_ORDER } from '../../../entities/gun/gun.types';
import {
  PACE,
  PADLOCK_SHARE,
  PLAYERS,
  PORTRAIT_PRICE,
  PRICE_DIGITS,
  RUNG_INCOME,
  type Player,
  type PlayerModel,
} from './launcherEconomy.data';

/** The padlocks never pay more than this share of a launcher, whatever the gap. */
const PADLOCK_SHARE_CAP = 0.6;

/** The ladder, lowest first (the starter is rung 0). */
export const LADDER: readonly string[] = GUN_DEFS.map((g) => g.id);

/** `value` kept to `digits` significant figures. */
export function roundTo(value: number, digits = PRICE_DIGITS): number {
  if (!(value > 0)) return 0;
  const m = 10 ** (Math.floor(Math.log10(value)) - digits + 1);
  return Math.round(value / m) * m;
}

/** Seconds a player spends in world `w` (0 the Garden). */
export function worldSeconds(p: PlayerModel, w: number): number {
  return p.worldS * (1 + p.worldGrowth * w);
}

/** Gold a second in world `w` holding rung `rung`. */
export function goldPerSecond(p: PlayerModel, w: number, rung: number): number {
  return p.goldPerS * (1 + p.perWorld * w) * (1 + RUNG_INCOME * rung);
}

/** The gap before launcher `rung` is due for the middle player, seconds. */
export function gapFor(rung: number): number {
  if (rung <= 1) return PACE.firstS;
  if (rung <= PACE.earlyRungs) return PACE.earlyGapS;
  return PACE.earlyGapS * (1 + PACE.laterGrowth) ** (rung - PACE.earlyRungs);
}

/** A journey, a second at a time: the world, the seconds into it, and the padlocks broken in that second. */
class Journey {
  w = 0;
  inW = 0;
  constructor(private readonly _p: PlayerModel) {}

  /** Moves one second on; returns how many padlocks broke in it. */
  step(): number {
    const before = this.inW;
    this.inW += 1;
    const broke = this._p.padlocksAtS.filter((s) => s > before && s <= this.inW).length;
    if (this.inW >= worldSeconds(this._p, this.w)) {
      this.w++;
      this.inW = 0;
    }
    return broke;
  }
}

/**
 * Every launcher's price, rung 0 (free) to the ladder's top, set for the middle player's pace: what the
 * creatures pay that player over the gap, grossed up by the padlocks' share of the price as they come
 * on average (three a world), so a gap with a padlock in it costs no more than one without.
 */
export function derivePrices(length = LADDER.length): number[] {
  const p = PLAYERS.middle;
  const j = new Journey(p);
  const prices = [0];
  for (let rung = 1; rung < length; rung++) {
    const gap = Math.round(gapFor(rung));
    let earned = 0;
    let padlockRate = 0;
    for (let s = 0; s < gap; s++) {
      earned += goldPerSecond(p, j.w, rung - 1);
      padlockRate += p.padlocksAtS.length / worldSeconds(p, j.w);
      j.step();
    }
    // The padlocks pay this share of the price over the gap: the creatures pay the rest.
    const padlocks = Math.min(PADLOCK_SHARE_CAP, PADLOCK_SHARE * padlockRate);
    prices.push(Math.max(prices[rung - 1] ?? 0, roundTo(earned / (1 - padlocks))));
  }
  return prices;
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

/** The gold a padlock's burst pays toward launcher `nextId` (none when every launcher is owned). */
export function padlockGold(nextId: string | null, portrait = false): number {
  return nextId ? Math.round(PADLOCK_SHARE * priceOf(nextId, portrait)) : 0;
}

/** A launcher's rarity rank: 0 common, 1 rare, up to 8 ultimate. */
export function rarityRank(id: string): number {
  const gun = GUN_DEFS.find((g) => g.id === id);
  return gun ? Math.max(0, RARITY_ORDER.indexOf(gun.rarity)) : 0;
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

/** When `player` buys each launcher in `seconds` of play, starting with the starter and no gold. */
export function simulateJourney(player: Player, seconds: number, prices = launcherPrices()): Buy[] {
  const p = PLAYERS[player];
  const j = new Journey(p);
  const buys: Buy[] = [];
  let gold = 0;
  let rung = 0;
  let dueAt = -1;
  for (let t = 0; t < seconds && rung + 1 < prices.length; t++) {
    const next = prices[rung + 1] ?? Infinity;
    gold += goldPerSecond(p, j.w, rung) + PADLOCK_SHARE * next * j.step();
    if (gold < next) continue;
    if (dueAt < 0) dueAt = t + PACE.buyDelayS;
    if (t < dueAt) continue;
    gold -= next;
    rung++;
    dueAt = -1;
    buys.push({ rung, atS: t + 1, world: j.w });
  }
  return buys;
}
