/**
 * The seams between the packages of the win and the wheel (no Phaser at run time). Each package puts its
 * part into `rewardSeam` as it loads; a part that is missing is null and its caller goes on without it.
 * Sound and buzz are called as `rewardSeam.sound?.claim()`. Also the state of the win being shown.
 */

import type Phaser from 'phaser';

import type { WheelNext } from '../../../types/save';
import type { ScenePieces } from '../sceneHosts';
import type { RewardClock } from './rewardClock';
import type { RewardMode } from './rewardRules';
import { rewardOn } from './rewardSwitch';

/** The win on screen, from the killing blow until the next world clears it. */
export interface CurrentWin {
  readonly placeId: string;
  /** The player's first win ever (decided at the killing blow: the save changes soon after). */
  readonly first: boolean;
  /** The sequence's clock, T = 0 at the killing blow. */
  readonly clock: RewardClock;
}

/** What the Big Win is given at T = 0. */
export interface BigWinHost {
  readonly pieces: ScenePieces;
  readonly win: CurrentWin;
  /** Where the villain was hit for the last time, and his size, px. */
  readonly villain: { readonly x: number; readonly y: number; readonly size: number };
}

/** What the reveal is given when the wheel lands (or at a returning launch). */
export interface RevealContext {
  readonly scene: Phaser.Scene;
  readonly choice: WheelNext;
  readonly fromId: string;
  readonly first: boolean;
  /** A returning launch: the reveal and the claim with no win before them. */
  readonly launch: boolean;
  readonly mode: RewardMode;
  /** The winner's card on the wheel as it lands, for the swell to start from (null: from the middle). */
  readonly card: {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
  } | null;
  /** Draw over this depth. */
  readonly depth: number;
}

export interface RewardSound {
  /** The Big Win's landings: 1 the gold (do), 2 the friend (mi), 3 the blaster bought (sol), 4 the wheel's rim (the octave). */
  landing(n: 1 | 2 | 3 | 4): void;
  /** The cage's bars rattle for `ms`, harder as they go. */
  rattle?(ms: number): void;
  /** The cage explodes; the friend lands in `landMs`. */
  crash?(landMs: number): void;
  /** One soft wooden tick: the wheel idling under the pointer (no note). Optional so a stand-in may leave it out. */
  idle?(): void;
  /** Schedules the spin's ticks: each peg's time in ms from now, in order; `loud` over 1 for a hard pull. */
  tickPlan(times: readonly number[], loud?: number): void;
  /** The pull is at `k` (0 to 1): the ratchet and the riser. */
  pull(k: number): void;
  release(k: number): void;
  /** Silence for the held breath, the band ducked. */
  hush(ms: number): void;
  /** The wheel lands on `nextId`: the chord in that world's key. */
  land(nextId: string, gold: boolean): void;
  claim(): void;
}

export interface RewardBuzz {
  /** The cage explodes. */
  crash?(): void;
  release(): void;
  peg(): void;
  land(): void;
  claim(): void;
}

export interface RewardSeam {
  /**
   * P1: plays the Big Win and returns true (false: it will not, and today's ending plays). It calls
   * `done` when the wheel may start to swing up (`wheelFromMs`, sooner when hurried) and draws the rest
   * of its own tail from the clock: from `done` on the scene no longer steps the round.
   */
  bigWin: ((host: BigWinHost, done: () => void) => boolean) | null;
  /** P5: the launcher the villain holds, or null when the ladder has run out. */
  worldPrize: (() => string | null) | null;
  /** P3: plays the reveal, the claim and the flight and returns true (false: today's flight plays). It calls `done` when the next world should begin. */
  reveal: ((ctx: RevealContext, done: () => void) => boolean) | null;
  /** P4. */
  sound: RewardSound | null;
  buzz: RewardBuzz | null;
}

export const rewardSeam: RewardSeam = {
  bigWin: null,
  worldPrize: null,
  reveal: null,
  sound: null,
  buzz: null,
};

let win: CurrentWin | null = null;

/** The win being shown, or null. */
export const currentWin = (): CurrentWin | null => win;

/** Whether a Big Win has played for the villain just beaten (the win moment then starts at the wheel). */
export const bigWinPlayed = (): boolean => win !== null;

/** Forgets the win: a new villain arrives, or the next world's first frame is up. */
export function clearWin(): void {
  win = null;
}

/** Calls `fn` the first time only. */
function once(fn: () => void): () => void {
  let called = false;
  return () => {
    if (called) return;
    called = true;
    fn();
  };
}

/** Starts the Big Win; false when it is switched off, missing or declines. `done` is called once at most. */
export function startBigWin(host: BigWinHost, done: () => void): boolean {
  if (!rewardOn() || !rewardSeam.bigWin) return false;
  win = host.win;
  if (rewardSeam.bigWin(host, once(done))) return true;
  win = null;
  return false;
}

/** Starts the reveal; false when it is switched off, missing or declines. `done` is called once at most. */
export function startReveal(ctx: RevealContext, done: () => void): boolean {
  return rewardOn() && (rewardSeam.reveal?.(ctx, once(done)) ?? false);
}

/** The launcher the villain holds: null when switched off, not built, or none is left. */
export function worldPrize(): string | null {
  return rewardOn() ? (rewardSeam.worldPrize?.() ?? null) : null;
}
