/** The duel's stage table and forgiveness ladder resolved into one plan (pure, unit-tested; package D5 owns it). */

import { MIN_WARN_MS } from './duel.data';
import { DUEL_RUNGS, DUEL_TIERS, SLOW_PAGE, type DuelRung, type DuelTier } from './duelTiers.data';

/** Everything a round is played by. */
export interface DuelPlan
  extends Omit<DuelTier, 'upTo' | 'warnMs'>, Omit<DuelRung, 'warnScale' | 'sure'> {
  readonly warnMs: number;
  /** Any hit on him while a question is open counts as the return. */
  readonly anyHitReturns: boolean;
}

/** The band of `stage` (1-based; past the last band, the last). */
export function duelTierFor(stage: number): DuelTier {
  return DUEL_TIERS.find((t) => stage <= t.upTo) ?? (DUEL_TIERS[DUEL_TIERS.length - 1] as DuelTier);
}

/** The band's warning at `stage`, in even steps from its first stage to its last. */
export function tierWarnMs(stage: number): number {
  const i = DUEL_TIERS.indexOf(duelTierFor(stage));
  const t = DUEL_TIERS[i] as DuelTier;
  const first = (DUEL_TIERS[i - 1]?.upTo ?? 0) + 1;
  const k = t.upTo > first ? Math.min(1, Math.max(0, (stage - first) / (t.upTo - first))) : 0;
  return t.warnMs[0] + (t.warnMs[1] - t.warnMs[0]) * k;
}

/** The rung after `knockOuts` in this world. */
export function rungFor(knockOuts: number): DuelRung {
  const i = Math.min(DUEL_RUNGS.length - 1, Math.max(0, Math.floor(knockOuts)));
  return DUEL_RUNGS[i] as DuelRung;
}

/** The plan of a round at `stage` after `knockOuts`, on a page too `slow` for timing or not. */
export function planFor(stage: number, knockOuts = 0, slow = false): DuelPlan {
  const { warnMs: _band, upTo: _upTo, ...tier } = duelTierFor(stage);
  const { warnScale, sure, ...rung } = rungFor(knockOuts);
  const warn = tierWarnMs(stage) * warnScale * (slow ? SLOW_PAGE.warnScale : 1);
  return {
    ...tier,
    ...rung,
    questions: Math.max(1, tier.questions - rung.fewerQuestions),
    warnMs: Math.max(MIN_WARN_MS, Math.round(warn)),
    spares: sure ? 'always' : tier.spares,
    anyHitReturns: slow,
  };
}
