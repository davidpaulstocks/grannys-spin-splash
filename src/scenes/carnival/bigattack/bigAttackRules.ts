/** The big attacks as pure rules (unit-tested): the tier of a world, when the next is due, and what a hit during a wind-up does. */

import { leadMs } from '../hitlayer/hitSources';
import type { Shot } from '../skill/shotRules';
import { BIG_TIERS, COUNTER_MUL, type BigKind, type BigTier } from './bigAttack.data';

/** The tier of world `world` (1-based). */
export function bigTierFor(world: number): BigTier {
  return BIG_TIERS.find((t) => world <= t.upTo) ?? (BIG_TIERS[BIG_TIERS.length - 1] as BigTier);
}

/** A fight's record of big attacks: how many so far and when the last one ended, ms (-1: none). */
export interface BigLog {
  readonly count: number;
  readonly lastEndMs: number;
}

export const NO_BIG: BigLog = { count: 0, lastEndMs: -1 };

/** The big attack the slot at fight time `ms` should be, or null for a plain one. */
export function bigDue(tier: BigTier, log: BigLog, ms: number): BigKind | null {
  if (log.count >= tier.max || ms < tier.firstAtMs) return null;
  if (log.lastEndMs >= 0 && ms - log.lastEndMs < tier.cooldownMs) return null;
  const kind = tier.pattern[log.count % tier.pattern.length] ?? 'lunge';
  return kind === 'fast' && tier.fastMs <= 0 ? 'lunge' : kind;
}

/** How long the wind-up of `kind` lasts in `tier`, ms. */
export function windupMs(tier: BigTier, kind: BigKind): number {
  return leadMs(kind === 'fast' ? tier.fastMs : tier.lungeMs);
}

/** Whether a hit of `shot` landing on him during a wind-up stops it (a strong, drawn-back throw does; a quick lob only flinches). */
export function interrupts(shot: Shot | null | undefined): boolean {
  return !!shot && shot.kind !== 'lob';
}

/** The extra damage a counter adds to a hit of `damage`. */
export function counterBonus(damage: number): number {
  return damage * COUNTER_MUL;
}
