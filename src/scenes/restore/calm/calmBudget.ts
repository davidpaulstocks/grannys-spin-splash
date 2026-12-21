/** The budget (pure, unit-tested): how many things may ask for the eye, and the caps on shake, flash, hit-stop and sparkle rate. */

import {
  FLASH_MAX_ALPHA,
  HIT_STOP_MAX_MS,
  MAX_ATTENTION_FX,
  ON_BEAT_SCALE,
  ON_BEAT_WINDOW_MS,
  SHAKE_MAX_PX,
} from '../restore.data';
import type { AttentionKind } from '../restore.types';
import { MAX_SPARKLES_PER_S, SPARKLE_WINDOW_MS } from './calm.data';

/** Counts attention slots; refuses a request when `MAX_ATTENTION_FX` are held. */
export class CalmBudget {
  private readonly _held: AttentionKind[] = [];

  /** Slots in use now. */
  get count(): number {
    return this._held.length;
  }

  /** Takes a slot for `kind` if one is free. */
  request(kind: AttentionKind): boolean {
    if (this._held.length >= MAX_ATTENTION_FX) return false;
    this._held.push(kind);
    return true;
  }

  /** Gives back one slot of `kind` (nothing if none is held). */
  release(kind: AttentionKind): void {
    const at = this._held.indexOf(kind);
    if (at >= 0) this._held.splice(at, 1);
  }

  /** Gives back everything. */
  clear(): void {
    this._held.length = 0;
  }
}

/** A shake never over `SHAKE_MAX_PX`, never negative. */
export function capShake(px: number): number {
  return Math.max(0, Math.min(px, SHAKE_MAX_PX));
}

/** A flash never brighter than `FLASH_MAX_ALPHA`, never negative. */
export function capFlash(alpha: number): number {
  return Math.max(0, Math.min(alpha, FLASH_MAX_ALPHA));
}

/** A hit-stop never longer than `HIT_STOP_MAX_MS`, never negative. */
export function capHitStop(ms: number): number {
  return Math.max(0, Math.min(ms, HIT_STOP_MAX_MS));
}

/** Allows at most `MAX_SPARKLES_PER_S` in any `SPARKLE_WINDOW_MS`. */
export class SparkleLimiter {
  private _times: number[] = [];

  /** True (and counted) if a sparkle may show at `now`. */
  allow(now: number): boolean {
    this._times = this._times.filter((t) => now - t < SPARKLE_WINDOW_MS && t <= now);
    if (this._times.length >= MAX_SPARKLES_PER_S) return false;
    this._times.push(now);
    return true;
  }
}

/** True when `phase` (0 to 1 through a beat of `beatMs`) is within `ON_BEAT_WINDOW_MS` of a beat. */
export function onBeat(phase: number, beatMs: number): boolean {
  const p = phase - Math.floor(phase);
  return Math.min(p, 1 - p) * beatMs <= ON_BEAT_WINDOW_MS;
}

/** How much wider a splash's blot is: `ON_BEAT_SCALE` on the beat, 1 off it. */
export function onBeatScale(phase: number, beatMs: number): number {
  return onBeat(phase, beatMs) ? ON_BEAT_SCALE : 1;
}
