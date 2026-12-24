/**
 * The gold count-up as pure rules (unit-tested, `tests/unit/payoutRules.test.ts`): how a fight's
 * performance cuts the villain's gold into a base and four parts (hearts kept, bullseyes, the longest
 * chain, speed), and the count's timeline (a fast-then-slowing count of the base, then each part
 * adding in one step, then the stamp). The middling fight pays exactly the old figure (`payout.data.ts`).
 */

import {
  COUNT,
  LOCK_COUNT,
  PART_ORDER,
  PAYOUT_BASE,
  PAYOUT_MID,
  PAYOUT_WEIGHTS,
  type PayoutPart,
} from './payout.data';

/** How the fight went (null where a thing was not measured: it scores middling). */
export interface PerfStats {
  readonly heartsLeft: number | null;
  readonly heartsMax: number;
  /** Pops this round, and how many of them were bullseyes. */
  readonly pops: number;
  readonly bullseyes: number;
  /** The longest chain this round (null when the chain is off). */
  readonly chainBest: number | null;
  /** The fight's length as a share of the villain's patience (null when not measured). */
  readonly fightShare: number | null;
}

/** A middling fight (every score 0.5). */
export const MIDDLING: PerfStats = {
  heartsLeft: PAYOUT_MID.hearts,
  heartsMax: 3,
  pops: 20,
  bullseyes: 20 * PAYOUT_MID.bullseyeShare,
  chainBest: PAYOUT_MID.chain,
  fightShare: PAYOUT_MID.midShare,
};

const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5);

/** Each part's score, 0 to 1 (0.5 middling). */
export function partScores(s: PerfStats): Record<PayoutPart, number> {
  const max = Math.max(2, s.heartsMax);
  const hearts = s.heartsLeft === null ? 0.5 : clamp01((s.heartsLeft - 1) / (max - 1));
  const bullseye =
    s.pops < PAYOUT_MID.bullseyeMinPops
      ? 0.5
      : clamp01(s.bullseyes / s.pops / (2 * PAYOUT_MID.bullseyeShare));
  const chain =
    s.chainBest === null ? 0.5 : clamp01((s.chainBest - 1) / (2 * (PAYOUT_MID.chain - 1)));
  const span = PAYOUT_MID.midShare - PAYOUT_MID.fastShare;
  const speed =
    s.fightShare === null ? 0.5 : clamp01(1 - (s.fightShare - PAYOUT_MID.fastShare) / (2 * span));
  return { hearts, bullseye, chain, speed };
}

/** The villain's gold as the count-up pays it: the base, each part, and their sum (the total paid). */
export interface PayoutPlan {
  readonly base: number;
  readonly parts: Readonly<Record<PayoutPart, number>>;
  readonly total: number;
  /** The total over the villain's plain gold (1 for a middling fight). */
  readonly ratio: number;
}

/** Cuts `villain` gold (the shop's `villainGold`) by performance `s`. */
export function payoutPlan(villain: number, s: PerfStats): PayoutPlan {
  const v = Math.max(0, Math.floor(villain));
  const sc = partScores(s);
  const base = Math.round(v * PAYOUT_BASE);
  const parts = {} as Record<PayoutPart, number>;
  for (const k of PART_ORDER) parts[k] = Math.round(v * PAYOUT_WEIGHTS[k] * sc[k]);
  const total = base + PART_ORDER.reduce((sum, k) => sum + parts[k], 0);
  return { base, parts, total, ratio: v > 0 ? total / v : 0 };
}

/** One step of the count: when (ms after the villain fell), the figure it reaches, and what it is. */
export interface CountStep {
  readonly atMs: number;
  readonly value: number;
  readonly part: PayoutPart | 'base';
}

/** The count's timeline: the steps, when the stamp lands and when the card is gone. */
export interface CountTimeline {
  readonly steps: readonly CountStep[];
  readonly stampMs: number;
  readonly endMs: number;
  readonly startMs: number;
}

const easeOut = (k: number): number => 1 - (1 - k) * (1 - k);

/** The count-up for `plan`: a part worth nothing has no row. Squeezed so it never runs past `COUNT.maxMs`. */
export function countTimeline(plan: PayoutPlan): CountTimeline {
  const rows = PART_ORDER.filter((k) => plan.parts[k] > 0);
  const startMs = COUNT.inAtMs + COUNT.inMs;
  const tail = COUNT.stampGapMs + COUNT.holdMs + COUNT.fadeMs;
  const room = COUNT.maxMs - startMs - tail;
  const want = COUNT.baseMs + rows.length * COUNT.rowMs;
  const k = want > room ? room / want : 1;
  const steps: CountStep[] = [];
  const n = COUNT.baseSteps;
  for (let i = 1; i <= n; i++)
    steps.push({
      atMs: startMs + ((COUNT.baseMs * k) / n) * i,
      value: Math.round(plan.base * easeOut(i / n)),
      part: 'base',
    });
  let t = startMs + COUNT.baseMs * k;
  let value = plan.base;
  for (const r of rows) {
    t += COUNT.rowMs * k;
    value += plan.parts[r];
    steps.push({ atMs: t, value, part: r });
  }
  const stampMs = t + COUNT.stampGapMs;
  return { steps, stampMs, endMs: stampMs + COUNT.holdMs + COUNT.fadeMs, startMs };
}

/** The figure shown `t` ms after the fall: each step's rise eased in (fast, then slowing). */
export function shownAt(tl: CountTimeline, t: number): number {
  let prevT = tl.startMs;
  let prevV = 0;
  for (const s of tl.steps) {
    if (t < s.atMs) {
      const k = Math.max(0, (t - prevT) / Math.max(1, s.atMs - prevT));
      return Math.round(prevV + (s.value - prevV) * easeOut(Math.min(1, k)));
    }
    prevT = s.atMs;
    prevV = s.value;
  }
  return prevV;
}

/** How many steps have landed by `t` (each one ticks). */
export function stepsLanded(tl: CountTimeline, t: number): number {
  return tl.steps.filter((s) => s.atMs <= t).length;
}

/** The padlock's small count-up of `gold`: the figure `t` ms after it began, and the step it is on. */
export function lockShown(gold: number, t: number): { value: number; step: number; done: boolean } {
  const k = Math.max(0, Math.min(1, t / LOCK_COUNT.countMs));
  const step = Math.min(LOCK_COUNT.steps, Math.floor(k * LOCK_COUNT.steps));
  return { value: Math.round(gold * easeOut(k)), step, done: k >= 1 };
}
