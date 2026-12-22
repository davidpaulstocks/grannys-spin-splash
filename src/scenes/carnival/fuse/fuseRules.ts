/** Pure rules of a fuse: when it is ready, what a shot does, how full its ring is. No Phaser; times are live-play ms. */

import { TINK_BURST_GAP_MS, TINK_MAX_INDEX, type FuseRow } from './fuses.data';

export interface FuseState {
  readonly row: FuseRow;
  readonly seed: number;
  /** Cracks landed so far. */
  readonly cracks: number;
  /** When the next crack becomes ready (live-play ms). */
  readonly readyAtMs: number;
  /** When the ring began refilling. */
  readonly sinceMs: number;
  /** After the last crack: when a shot may set it off. */
  readonly pressableAtMs: number;
  readonly tinkRun: number;
  readonly lastTinkMs: number;
  readonly done: boolean;
}

export type FuseOutcome = 'tink' | 'crack' | 'burst' | 'ignored';

export interface FuseHit {
  readonly state: FuseState;
  readonly outcome: FuseOutcome;
  /** Which note of the tink ladder (0 up). */
  readonly tinkIndex: number;
}

/** A repeatable pseudo-random number in [-1, 1] for (seed, n). */
export function jitter01(seed: number, n: number): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(n + 1, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39);
  h ^= h >>> 15;
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

/** A fresh fuse. */
export function createFuse(row: FuseRow, seed: number): FuseState {
  const first = row.firstReadyAtMs + jitter01(seed, 0) * row.firstJitterMs;
  return {
    row,
    seed,
    cracks: 0,
    readyAtMs: nextReadyAt(row, seed, 0, first, row.stages === 1),
    sinceMs: 0,
    pressableAtMs: Infinity,
    tinkRun: 0,
    lastTinkMs: -Infinity,
    done: false,
  };
}

function nextReadyAt(row: FuseRow, _seed: number, _n: number, at: number, last: boolean): number {
  return last ? Math.max(at, row.earliestFinalMs) : at;
}

/** True once every crack has landed: the glass is gone and a shot may set it off. */
export function isOpen(f: FuseState): boolean {
  return f.cracks >= f.row.stages;
}

/** Whether a shot now does something more than tink. */
export function isReady(f: FuseState, nowMs: number): boolean {
  if (f.done) return false;
  return isOpen(f) ? nowMs >= f.pressableAtMs : nowMs >= f.readyAtMs;
}

/** 0 to 1: how full the ring round the base is (full means ready). */
export function ringFill(f: FuseState, nowMs: number): number {
  if (f.done) return 0;
  if (isOpen(f)) return nowMs >= f.pressableAtMs ? 1 : 0.5;
  const span = Math.max(1, f.readyAtMs - f.sinceMs);
  return Math.min(1, Math.max(0, (nowMs - f.sinceMs) / span));
}

/** What a shot does at `nowMs`. */
export function hitFuse(f: FuseState, nowMs: number): FuseHit {
  if (f.done) return { state: f, outcome: 'ignored', tinkIndex: 0 };
  if (isOpen(f)) {
    if (nowMs < f.pressableAtMs) return tink(f, nowMs);
    return { state: { ...f, done: true }, outcome: 'burst', tinkIndex: 0 };
  }
  if (nowMs < f.readyAtMs) return tink(f, nowMs);
  const cracks = f.cracks + 1;
  const last = cracks >= f.row.stages;
  const gap = f.row.readyEveryMs + jitter01(f.seed, cracks) * f.row.jitterMs;
  const readyAtMs = nextReadyAt(f.row, f.seed, cracks, nowMs + gap, cracks === f.row.stages - 1);
  return {
    state: {
      ...f,
      cracks,
      readyAtMs: last ? Infinity : readyAtMs,
      sinceMs: nowMs,
      pressableAtMs: last ? nowMs + f.row.pressDelayMs : Infinity,
    },
    outcome: 'crack',
    tinkIndex: 0,
  };
}

function tink(f: FuseState, nowMs: number): FuseHit {
  const run = nowMs - f.lastTinkMs <= TINK_BURST_GAP_MS ? f.tinkRun + 1 : 0;
  return {
    state: { ...f, tinkRun: run, lastTinkMs: nowMs },
    outcome: 'tink',
    tinkIndex: Math.min(TINK_MAX_INDEX, run),
  };
}

/**
 * The live-play times at which each crack lands if the player cracks the instant it is ready (the
 * median player, and what the loop ledger schedules from). The last entry is when it is open.
 */
export function promptCrackTimes(row: FuseRow, seed: number): number[] {
  let f = createFuse(row, seed);
  const out: number[] = [];
  while (!isOpen(f)) {
    const at = f.readyAtMs;
    f = hitFuse(f, at).state;
    out.push(at);
  }
  return out;
}
