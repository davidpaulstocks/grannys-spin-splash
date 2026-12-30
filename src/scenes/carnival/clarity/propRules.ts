/** The fence runner, the prize on the post and the chest on the shelf as pure rules (unit-tested). */

import type { ArcBand } from '../depthfire/depthfire.data';
import { FENCE_RUN, LEDGE, POST } from './clarity.data';

const unit = (k: number): number => Math.max(0, Math.min(1, k));

/** Where across the view the runner is, `ms` after it showed (0 and 1 are the edges): it peeks in, waits, then dashes. */
export function runnerAt(ms: number): number {
  const peek = 0.09;
  if (ms < FENCE_RUN.tellMs) {
    const k = unit(ms / (FENCE_RUN.tellMs * 0.3));
    return -0.08 + (peek + 0.08) * (1 - (1 - k) ** 3);
  }
  const k = (ms - FENCE_RUN.tellMs) / FENCE_RUN.crossMs;
  // Quick off the mark, a pause for breath past the middle, away.
  return peek + (1.1 - peek) * (k + 0.035 * Math.sin(k * Math.PI * 2));
}

export const runnerGone = (ms: number): boolean => ms >= FENCE_RUN.tellMs + FENCE_RUN.crossMs;

/** What a splashed runner pays for a creature worth `gold`; twice as much to a shot on the back line. */
export const runnerPay = (gold: number, onLine: boolean): number =>
  Math.max(1, Math.round(gold)) * FENCE_RUN.pay * (onLine ? FENCE_RUN.double : 1);

/** Counts the open play until the next runner. */
export class RunnerClock {
  private _left: number = FENCE_RUN.firstMs;

  /** `dt` ms of open play passed: true when one is due (and stays due until `sent` or `wait`). */
  step(dt: number): boolean {
    this._left -= dt;
    return this._left <= 0;
  }
  sent(): void {
    this._left = FENCE_RUN.gapMs;
  }
  /** It could not come: asks again shortly. */
  wait(): void {
    this._left = FENCE_RUN.retryMs;
  }
}

/** How many of the plaque's pegs are lit for `share` of the price: any gold at all lights one, all of them only when it is paid for. */
export function pegsLit(share: number): number {
  if (share >= 1) return POST.pegs;
  if (share <= 0) return 0;
  return Math.max(1, Math.min(POST.pegs - 1, Math.floor(share * POST.pegs)));
}

/** What a bomb touching the chest does: a lob knocks it down at once, anything else shakes it until it has been shaken enough. */
export function knock(band: ArcBand | null, shakenBefore: number): 'shake' | 'fall' {
  return band === 'lob' || shakenBefore >= LEDGE.shakes ? 'fall' : 'shake';
}

/** The chest's fall, `k` 0 to 1 of its time: down a height of 1 with one bounce, and its turn. */
export function tumble(k: number): { down: number; turn: number } {
  const t = unit(k);
  const hit = 0.7;
  if (t < hit) return { down: (t / hit) ** 2, turn: (t / hit) * Math.PI * 2 };
  const b = (t - hit) / (1 - hit);
  return { down: 1 - 0.16 * 4 * b * (1 - b), turn: Math.PI * 2 };
}

/** Where the target chest is after `hits` hits (never past the number that cracks it), and whether that opens it. */
export function crack(hits: number, need: number = LEDGE.hits): { hits: number; open: boolean } {
  const n = Math.max(0, Math.min(need, Math.floor(hits)));
  return { hits: n, open: n >= need };
}

/** The chest's glow, 0 to 1, `ms` into its life: it breathes, and each hit already taken makes it keener. */
export function chestGlow(ms: number, hits: number): number {
  const [lo, hi] = LEDGE.glowAlpha;
  const breath = 0.5 + 0.5 * Math.sin((ms / LEDGE.glowMs) * Math.PI * 2);
  return Math.min(1, lo + (hi - lo) * breath + 0.1 * Math.max(0, hits));
}

/** Whether a hit counts now: only while it stands, ready (faded in) and the stage is open. */
export const chestReady = (stage: string, alpha: number, open: boolean): boolean =>
  stage === 'up' && alpha >= 0.9 && open;
