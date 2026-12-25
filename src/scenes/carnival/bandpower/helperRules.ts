/**
 * The helpers' throws as pure rules (unit-tested): when each musician throws (every `everyMs`, the band
 * never closer than `gapMs`, so the total is capped whatever the line-up) and which creature it aims at
 * (the weakest, then the nearest; never the boss, a shielded one, the caged singer or one leaving).
 */

import { HELPER } from './bandpower.data';

export interface Pick {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly hp: number;
  readonly isBoss: boolean;
  readonly shield: number;
  readonly kind: string;
  readonly live: boolean;
  readonly leaving: boolean;
}

/** Whether a helper may aim at `t` inside the box (left, top, right, bottom). */
export function aimable(t: Pick, box: readonly [number, number, number, number]): boolean {
  const [l, top, r, b] = box;
  return (
    t.live &&
    !t.isBoss &&
    !t.leaving &&
    t.shield <= 0 &&
    t.kind !== 'singer' &&
    t.x >= l &&
    t.x <= r &&
    t.y >= top &&
    t.y <= b
  );
}

/** The creature to aim at from (fx, fy): the weakest, then the nearest; never one another drop is already on. */
export function pickTarget<T extends Pick>(
  list: readonly T[],
  fx: number,
  fy: number,
  box: readonly [number, number, number, number],
  claimed: ReadonlySet<number>,
): T | null {
  let best: T | null = null;
  let bestKey = Infinity;
  for (const t of list) {
    if (claimed.has(t.id) || !aimable(t, box)) continue;
    const key = t.hp * 1e6 + Math.hypot(t.x - fx, t.y - fy);
    if (key < bestKey) {
      bestKey = key;
      best = t;
    }
  }
  return best;
}

/**
 * When the band throws: each musician waits `everyMs` after its own throw, and the band waits `gapMs`
 * after any throw. `due(now)` names the musician whose turn it is (or -1); `threw` books it.
 */
export class HelperClock {
  private readonly _next: number[];
  private _bandNext: number;

  constructor(
    count: number,
    startMs: number,
    private readonly _everyMs: number = HELPER.everyMs,
    private readonly _gapMs: number = HELPER.gapMs,
  ) {
    // The musicians start a step apart, so they throw in turn rather than at once.
    this._next = Array.from({ length: count }, (_, i) => startMs + i * _gapMs);
    this._bandNext = startMs;
  }

  /** The musician due to throw at `nowMs` (the one waiting longest), or -1. */
  due(nowMs: number): number {
    if (nowMs < this._bandNext) return -1;
    let pick = -1;
    for (let i = 0; i < this._next.length; i++) {
      const at = this._next[i] as number;
      if (at <= nowMs && (pick < 0 || at < (this._next[pick] as number))) pick = i;
    }
    return pick;
  }

  /** Musician `i` threw at `nowMs`. */
  threw(i: number, nowMs: number): void {
    this._next[i] = nowMs + this._everyMs;
    this._bandNext = nowMs + this._gapMs;
  }

  /** Nothing to aim at: musician `i` looks again a little later (not a whole turn). */
  idle(i: number, nowMs: number): void {
    this._next[i] = nowMs + this._gapMs / 3;
  }
}

/** The most throws the band can make in `ms` with `count` musicians (the unit test's model of the cap). */
export function maxThrows(count: number, ms: number): number {
  if (count <= 0) return 0;
  const perMusician = Math.floor(ms / HELPER.everyMs) + 1;
  const band = Math.floor(ms / HELPER.gapMs) + 1;
  return Math.min(perMusician * count, band);
}
