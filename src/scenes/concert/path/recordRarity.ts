/**
 * The Gold Record's rarity climb (pure, unit-tested): the record starts common and each of its
 * three taps may lift it one rarity (common, rare, epic, legendary). Nothing is bought and nothing
 * is lost: a tap that does not climb changes nothing, the prize inside is fixed, and only the
 * bonus coins vary with the rarity. The first record a player opens climbs by script.
 */

import {
  FIRST_RECORD_SCRIPT,
  RECORD_COIN_MULT,
  RECORD_TAPS,
  RECORD_UP_CHANCE,
} from '../prizePath.data';

/** Rarity names, lowest first; the index is the rarity. */
export const RECORD_RARITIES = ['common', 'rare', 'epic', 'legendary'] as const;
export type RecordRarity = (typeof RECORD_RARITIES)[number];

/** The top rarity's index. */
export const TOP_RARITY = RECORD_RARITIES.length - 1;

/** The result of a record's taps: whether each tap climbed, and the rarity it ends on (an index). */
export interface RecordRoll {
  readonly climbs: readonly boolean[];
  readonly rarity: number;
}

/** The rarity reached from `start` after `climbs` (true is a climb), never past the top. */
export function rarityAfter(climbs: readonly boolean[], start = 0): number {
  let r = start;
  for (const up of climbs) if (up && r < TOP_RARITY) r += 1;
  return r;
}

/** Rolls a record's taps with `random` (0 to 1); the first record ever opened follows the script. */
export function rollRecord(first: boolean, random: () => number = Math.random): RecordRoll {
  if (first) {
    return { climbs: [...FIRST_RECORD_SCRIPT], rarity: rarityAfter(FIRST_RECORD_SCRIPT) };
  }
  const climbs: boolean[] = [];
  let r = 0;
  for (let tap = 0; tap < RECORD_TAPS; tap++) {
    const chance = RECORD_UP_CHANCE[r] ?? 0;
    const up = r < TOP_RARITY && random() < chance;
    climbs.push(up);
    if (up) r += 1;
  }
  return { climbs, rarity: r };
}

/** The exact odds of ending on each rarity, worked out from the climb chances (they sum to 1). */
export function finalOdds(): readonly number[] {
  let odds: number[] = RECORD_RARITIES.map((_, i) => (i === 0 ? 1 : 0));
  for (let tap = 0; tap < RECORD_TAPS; tap++) {
    const next = odds.map(() => 0);
    odds.forEach((p, r) => {
      const chance = r < TOP_RARITY ? (RECORD_UP_CHANCE[r] ?? 0) : 0;
      next[r] = (next[r] ?? 0) + p * (1 - chance);
      if (r < TOP_RARITY) next[r + 1] = (next[r + 1] ?? 0) + p * chance;
    });
    odds = next;
  }
  return odds;
}

/** The coin multiplier for a rarity index (the bonus coins are the base seconds of income times this). */
export function coinMultiplier(rarity: number): number {
  return RECORD_COIN_MULT[Math.min(TOP_RARITY, Math.max(0, rarity))] ?? 1;
}
