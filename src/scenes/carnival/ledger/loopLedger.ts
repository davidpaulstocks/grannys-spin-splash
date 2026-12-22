/** The loop ledger: the first minutes of a run as a list of open questions, and four rules over it. Pure; no Phaser. */

import { LEDGER, type LoopKind } from './ledger.data';

/** One thing a player is waiting to see resolve. Times are live-play seconds. */
export interface Loop {
  readonly id: string;
  readonly kind: LoopKind;
  readonly openS: number;
  readonly closeS: number;
}

export type Horizon = 'short' | 'medium' | 'long';
const RANK: Record<Horizon, number> = { short: 0, medium: 1, long: 2 };

export interface Violation {
  readonly rule: 1 | 2 | 3 | 4;
  readonly atS: number;
  readonly why: string;
}

/** Short under ten seconds, medium to a minute, long beyond. */
export function horizonOf(l: Loop): Horizon {
  const d = l.closeS - l.openS;
  return d < LEDGER.mediumFromS ? 'short' : d < LEDGER.longFromS ? 'medium' : 'long';
}

const isOpen = (l: Loop, t: number): boolean => l.openS <= t && t < l.closeS;

/** Rule 1: from `fromS` to `toS`, every second has two open loops, one of them medium or long. */
export function ruleOpenQuestions(loops: readonly Loop[], fromS: number, toS: number): Violation[] {
  const out: Violation[] = [];
  for (let t = fromS; t <= toS; t++) {
    const open = loops.filter((l) => isOpen(l, t));
    if (open.length < 2)
      out.push({ rule: 1, atS: t, why: `at t=${t} s only ${open.length} loop(s) open` });
    else if (!open.some((l) => horizonOf(l) !== 'short'))
      out.push({ rule: 1, atS: t, why: `at t=${t} s no medium or long loop is open` });
  }
  return out;
}

/** Rule 2: a medium or long loop closes only while an equal or longer one, opened enough earlier, stays open. */
export function ruleCovered(loops: readonly Loop[], fromS: number, toS: number): Violation[] {
  const out: Violation[] = [];
  for (const l of loops) {
    if (horizonOf(l) === 'short' || l.closeS < fromS || l.closeS > toS) continue;
    const covered = loops.some(
      (m) =>
        m !== l &&
        RANK[horizonOf(m)] >= RANK[horizonOf(l)] &&
        m.openS <= l.closeS - LEDGER.coverGapS &&
        m.closeS > l.closeS,
    );
    if (!covered)
      out.push({
        rule: 2,
        atS: l.closeS,
        why: `${l.id} closes at ${l.closeS.toFixed(1)} s with nothing to follow it`,
      });
  }
  return out;
}

/** Rule 3: no more than `burstMax` medium or long closures inside any `burstWindowS` window. */
export function ruleNoBurst(loops: readonly Loop[], fromS: number, toS: number): Violation[] {
  const closes = loops
    .filter((l) => horizonOf(l) !== 'short' && l.closeS >= fromS && l.closeS <= toS)
    .map((l) => l.closeS)
    .sort((a, b) => a - b);
  const out: Violation[] = [];
  for (let i = 0; i + LEDGER.burstMax < closes.length; i++) {
    const a = closes[i] ?? 0;
    const b = closes[i + LEDGER.burstMax] ?? 0;
    if (b - a < LEDGER.burstWindowS)
      out.push({
        rule: 3,
        atS: b,
        why: `${LEDGER.burstMax + 1} closures between ${a.toFixed(1)} and ${b.toFixed(1)} s`,
      });
  }
  return out;
}

/** Times at which a loop of a kind not opened in the window before it opens. */
export function newKindOpenings(loops: readonly Loop[]): number[] {
  const sorted = [...loops].sort((a, b) => a.openS - b.openS);
  const out: number[] = [];
  sorted.forEach((l, i) => {
    const seenBefore = sorted
      .slice(0, i)
      .some((m) => m.kind === l.kind && l.openS - m.openS < LEDGER.newKindWindowS);
    if (!seenBefore) out.push(l.openS);
  });
  return out;
}

/** Rule 4: no stretch of `newKindEveryS` between new-kind openings (the run's start counts as one). */
export function ruleNewKinds(loops: readonly Loop[], fromS: number, toS: number): Violation[] {
  const marks = [0, ...newKindOpenings(loops), toS + LEDGER.newKindEveryS].sort((a, b) => a - b);
  const out: Violation[] = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1] ?? 0;
    const b = marks[i] ?? 0;
    if (b - a > LEDGER.newKindEveryS && b > fromS && a < toS)
      out.push({
        rule: 4,
        atS: a + LEDGER.newKindEveryS,
        why: `nothing new opens between ${a.toFixed(1)} and ${b.toFixed(1)} s`,
      });
  }
  return out;
}

/** Every violation of the four rules over the watched seconds. */
export function checkLedger(loops: readonly Loop[]): Violation[] {
  const { fromS, toS } = LEDGER;
  return [
    ...ruleOpenQuestions(loops, fromS, toS),
    ...ruleCovered(loops, fromS, toS),
    ...ruleNoBurst(loops, fromS, toS),
    ...ruleNewKinds(loops, fromS, toS),
  ];
}
