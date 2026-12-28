/**
 * The salvo as pure rules (no Phaser, unit-tested): how many bombs a charge throws and how big, when
 * each thing in the way pops, and where and when every bomb flies so that bombs land on what pops.
 */

import type { BlastShape, Pt } from '../chargeRules';
import { SALVO } from './salvo.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Bombs in a salvo of charge `share` and their size against a normal bomb (`low`: a phone). */
export function salvoOf(share: number, low: boolean): { count: number; size: number } {
  const s = SALVO.steps;
  let i = 0;
  while (i < s.length - 2 && share > (s[i + 1]?.share ?? 1)) i++;
  const a = s[i] ?? s[0];
  const b = s[i + 1] ?? a;
  const t = clamp01((share - a.share) / Math.max(1e-6, b.share - a.share));
  const n = low ? lerp(a.low, b.low, t) : lerp(a.count, b.count, t);
  return { count: Math.round(n), size: lerp(a.size, b.size, t) };
}

/** When a thing `at` px along a blast `length` px long pops, ms after the release (further is never sooner). */
export function popDelay(at: number, length: number): number {
  return SALVO.popLeadMs + SALVO.popSpanMs * clamp01(at / Math.max(1, length));
}

/** Something a bomb may be thrown at: where it is and when it pops. */
export interface SalvoMark extends Pt {
  readonly delayMs: number;
}

export interface SalvoOrder {
  readonly muzzle: Pt;
  readonly angle: number;
  readonly shape: BlastShape;
  /** How far along the aim the screen can be seen, px. */
  readonly seen: number;
  readonly marks: readonly SalvoMark[];
  readonly boss: (SalvoMark & { readonly r: number }) | null;
  readonly low: boolean;
}

/** One bomb: when it leaves, how long it flies, where it lands, which way it bows. */
export interface SalvoBomb {
  readonly leaveMs: number;
  readonly flyMs: number;
  readonly x: number;
  readonly y: number;
  readonly bow: number;
  /** It lands on something that pops as it does. */
  readonly onMark: boolean;
}

/** The fan's half angle as the salvo flies it. */
export function fanHalf(s: BlastShape): number {
  const least = lerp(SALVO.minHalfAngle[0], SALVO.minHalfAngle[1], clamp01(s.share));
  return Math.max(least, Math.atan2(s.halfEnd, s.length) * SALVO.laneSpread);
}

/** The mark a bomb leaving at `leave` should take: one it can still reach in time, far from those taken. */
function pickMark(o: SalvoOrder, left: SalvoMark[], taken: Pt[], leave: number): SalvoMark | null {
  let best: SalvoMark | null = null;
  let score = -Infinity;
  for (const m of left) {
    if (m.delayMs - leave < SALVO.minFlyMs) continue;
    const off = Math.abs(
      (m.x - o.muzzle.x) * Math.sin(o.angle) - (m.y - o.muzzle.y) * Math.cos(o.angle),
    );
    // The lead bomb goes up the middle; every later one where no bomb has gone yet.
    const v = taken.length ? Math.min(...taken.map((t) => Math.hypot(t.x - m.x, t.y - m.y))) : -off;
    if (v > score) [best, score] = [m, v];
  }
  return best;
}

/** Where a bomb with nothing to hit lands: lanes from the edges of the fan in, alternating sides, near and far. */
function lane(o: SalvoOrder, i: number, count: number): Pt & { readonly dist: number } {
  const side = i % 2 ? 1 : -1;
  const steps = Math.max(1, Math.ceil(count / 2) - 1);
  const out = Math.max(0, 1 - Math.floor(i / 2) / steps);
  const a = o.angle + side * fanHalf(o.shape) * out;
  const far = Math.min(o.shape.length, o.seen);
  const [near, top] = SALVO.laneReach;
  // A step of the golden ratio never lands two neighbours at the same height.
  const dist = far * lerp(near, top, (0.35 + i * 0.618) % 1);
  return { x: o.muzzle.x + Math.cos(a) * dist, y: o.muzzle.y + Math.sin(a) * dist, dist };
}

/**
 * Every bomb of the salvo, in the order they leave: the lead one at what is up the middle, then turn
 * about a lane of the fan (so it opens wide at once) and something that pops.
 */
export function planSalvo(o: SalvoOrder): SalvoBomb[] {
  const { count } = salvoOf(o.shape.share, o.low);
  const gap = o.low ? SALVO.staggerLowMs : SALVO.staggerMs;
  const left = [...o.marks];
  const taken: Pt[] = [];
  const boss = o.boss;
  const aimed = Array.from({ length: count }, (_, i): SalvoMark | null => {
    if (i % 2 === 1) return null;
    if (boss) return bossMark(boss, i, i * gap);
    const m = pickMark(o, left, taken, i * gap);
    if (!m) return null;
    left.splice(left.indexOf(m), 1);
    taken.push(m);
    return m;
  });
  const lanes = aimed.filter((m) => !m).length;
  let next = 0;
  return aimed.map((m, i) => {
    const leaveMs = i * gap;
    const bow = (i % 2 ? 1 : -1) * (0.4 + ((i * 0.618) % 1) * 0.6);
    if (m) return { leaveMs, flyMs: m.delayMs - leaveMs, x: m.x, y: m.y, bow, onMark: true };
    const l = lane(o, next++, lanes);
    const [quick, slow] = SALVO.flyMs;
    const flyMs = lerp(quick, slow, clamp01(l.dist / Math.max(1, o.seen)));
    return { leaveMs, flyMs, x: l.x, y: l.y, bow, onMark: false };
  });
}

/** Where the `i`th bomb (0: the lead, at his middle) hits a boss, and when: the lead as the blast hits him, the rest after it. */
function bossMark(b: SalvoMark & { readonly r: number }, i: number, leave: number): SalvoMark {
  const r = i === 0 ? 0 : b.r * 0.55;
  return {
    x: b.x + Math.cos(i * 2.4) * r,
    y: b.y + Math.sin(i * 2.4) * r,
    delayMs: Math.max(b.delayMs, leave + SALVO.minFlyMs + 40),
  };
}
