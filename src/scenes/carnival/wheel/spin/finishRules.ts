/**
 * How the spin ends, as pure rules (unit-tested). The winner was chosen and saved long before; a plan
 * says how the wheel gets there. `spinBase` never goes back and ends exactly on the winner; what a
 * finish adds past the winner (the rock back, the wobble) is `spinAngle - spinBase`, always under half a
 * card, so every finish passes the same pegs. The tease only resolves upward: `fairRing`.
 */

import type { WheelNext, WheelSegment } from '../../../../types/save';
import { SPIN } from './spin.data';

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);
const outCubic = (k: number): number => 1 - Math.pow(1 - k, 3);

/** `land` is the short easing of a hurried wheel. */
export type Finish = 'straight' | 'breath' | 'rock' | 'land';

/** The finish by the spin's number: a first spin and every gold one hold their breath, the rest take turns. */
export function finishFor(spin: number, gold: boolean, first = spin === 0): Finish {
  if (first || gold) return 'breath';
  return (['straight', 'breath', 'rock'] as const)[(((spin - 1) % 3) + 3) % 3] ?? 'straight';
}

/** One spin: from the angle it was let go at to the winner's. */
export interface SpinPlan {
  readonly from: number;
  readonly to: number;
  readonly ms: number;
  readonly n: number;
  readonly finish: Finish;
}

/** The landing angle of `winner` nearest to `turns` whole turns past `from` (never under half a turn on). */
export function landingNear(n: number, winner: number, from: number, turns: number): number {
  const base = -winner * (TAU / n);
  const k = Math.round((from + turns * TAU - base) / TAU);
  const at = base + k * TAU;
  return at < from + TAU / 2 ? at + TAU : at;
}

/** The next landing on `winner` at least half a card on from `angle`, for a hurried wheel; never past `limit`. */
export function landingNext(n: number, winner: number, angle: number, limit: number): number {
  const seg = TAU / n;
  const base = -winner * seg;
  return Math.min(limit, base + Math.ceil((angle + seg / 2 - base) / TAU - 1e-9) * TAU);
}

/** The spin's way at `u` of its time (both 0 to 1): whipped up to speed, fast, then a long ease. */
export function spinShape(u: number): number {
  const { whip: a, fast: f, ease: p } = SPIN;
  const x = clamp01(u);
  const v = 1 / (a / 2 + (f - a) + (1 - f) / p);
  if (x < a) return (v * x * x) / (2 * a);
  if (x < f) return v * (a / 2 + x - a);
  return v * (a / 2 + f - a + ((1 - f) / p) * (1 - Math.pow(1 - (x - f) / (1 - f), p)));
}

/** The wheel's angle `ms` into the plan, everything included. */
export function spinAngle(q: SpinPlan, ms: number): number {
  if (ms >= q.ms) return q.to;
  const seg = TAU / q.n;
  const way = (to: number, k: number): number => q.from + (to - q.from) * k;
  switch (q.finish) {
    case 'land':
      return way(q.to, outCubic(clamp01(ms / q.ms)));
    case 'straight':
      return way(q.to, spinShape(ms / q.ms));
    case 'rock': {
      const far = q.to + SPIN.rock.over * seg;
      const turn = q.ms - SPIN.rock.backMs;
      if (ms < turn) return way(far, spinShape(ms / turn));
      return far - (far - q.to) * smooth(clamp01((ms - turn) / SPIN.rock.backMs));
    }
    case 'breath': {
      const b = SPIN.breath;
      const peg = q.to - seg / 2;
      const edge = peg - b.edge * seg;
      const stop = q.ms - b.leftMs;
      if (ms < stop) return way(edge, spinShape(ms / stop));
      const t = ms - stop;
      if (t < b.creepMs) return edge + (peg - edge) * (t / b.creepMs);
      const past = ((b.wobbleDeg * Math.PI) / 180) as number;
      const d = t - b.creepMs;
      if (d < b.dropMs) return peg + (q.to + past - peg) * outCubic(d / b.dropMs);
      return (
        q.to +
        past * Math.cos(clamp01((d - b.dropMs) / (b.leftMs - b.creepMs - b.dropMs)) * (Math.PI / 2))
      );
    }
  }
}

/** The same without what a finish adds past the winner: non-decreasing, and exactly `to` at the end. */
export const spinBase = (q: SpinPlan, ms: number): number => Math.min(q.to, spinAngle(q, ms));

/** How many cards a second pass the pointer `ms` into the plan. */
export function cardsPerS(q: SpinPlan, ms: number): number {
  return (Math.abs(spinBase(q, ms + 8) - spinBase(q, ms - 8)) / (TAU / q.n)) * 62.5;
}

/** The pointer's bend at `angle`, 0 to 1: a peg pushes it as it comes, and it springs back once the peg is by. */
export function pointerBend(angle: number, n: number): number {
  const seg = TAU / n;
  const into = ((((angle + seg / 2) % seg) + seg) % seg) / seg;
  if (into > 0.7) return Math.pow((into - 0.7) / 0.3, 1.5);
  return -0.28 * Math.exp(-into * 14) * Math.cos(into * 26);
}

/**
 * The ring as the earned wheel shows it: a gold card that is not the winner never stands beside it, so
 * the pointer never hesitates on gold and leaves it. It swaps with the card that passes long before the
 * end; a ring too small for that shows no other gold.
 */
export function fairRing(ring: readonly WheelSegment[], winnerId: string): WheelSegment[] {
  const n = ring.length;
  const at = ring.findIndex((s) => s.id === winnerId);
  const out = [...ring];
  if (at < 0) return out;
  const safe = (at - 2 + n) % n;
  for (const by of [1, -1]) {
    const i = (at + by + n) % n;
    const s = out[i];
    if (i === at || !s?.gold) continue;
    const far = out[safe];
    if (n >= 5 && far && !far.gold) [out[i], out[safe]] = [far, s];
    else out[i] = { ...s, gold: false };
  }
  return out;
}

export const fairChoice = (c: WheelNext): WheelNext => ({ ...c, ring: fairRing(c.ring, c.id) });
