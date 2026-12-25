/** The close-up's pure rules (unit-tested): how long it delays the corner cage, and where its beats stand at a moment. */

import type { OpenKind } from '../coldopen/coldOpen.data';
import { CLOSE_UP, LOCK_AT, LOCK_DROP, PURPOSE_ON } from './purpose.data';

/** How much longer than the plain fling the cage takes to reach its corner, ms (0 with no close-up). */
export function closeUpDelayMs(kind: OpenKind, on = PURPOSE_ON): number {
  if (!on) return 0;
  const c = CLOSE_UP[kind];
  return c.pleadMs + c.shrinkMs;
}

export type CloseUpBeat = 'wait' | 'grow' | 'plead' | 'shrink' | 'done';

/** Where the close-up stands `sinceFlingMs` after his fling began (`growMs` is the fling's own length). */
export interface CloseUpAt {
  readonly beat: CloseUpBeat;
  /** 0 to 1 through the current beat. */
  readonly k: number;
  /** Padlocks clanked on so far (0 to 3). */
  readonly locks: number;
  /** For each padlock, 0 to 1 through its drop (1 once on). */
  readonly drops: readonly number[];
}

export function closeUpAt(kind: OpenKind, growMs: number, sinceFlingMs: number): CloseUpAt {
  const c = CLOSE_UP[kind];
  const t = sinceFlingMs;
  const plead = Math.max(0, t - growMs);
  const drops = LOCK_AT.map((at) => {
    if (c.pleadMs <= 0) return 1;
    return Math.min(1, Math.max(0, (plead - at * c.pleadMs) / LOCK_DROP.ms));
  });
  const locks = t < growMs ? 0 : drops.filter((d) => d >= 1).length;
  const mk = (beat: CloseUpBeat, k: number): CloseUpAt => ({
    beat,
    k: Math.min(1, Math.max(0, k)),
    locks: beat === 'shrink' || beat === 'done' ? 3 : locks,
    drops: beat === 'shrink' || beat === 'done' ? [1, 1, 1] : t < growMs ? [0, 0, 0] : drops,
  });
  if (t < 0) return mk('wait', 0);
  if (t < growMs) return mk('grow', t / growMs);
  if (plead < c.pleadMs) return mk('plead', plead / c.pleadMs);
  const s = plead - c.pleadMs;
  if (s < c.shrinkMs) return mk('shrink', s / c.shrinkMs);
  return mk('done', 1);
}

/** The ease of the cage's growth to the middle: out, with an overshoot that settles. */
export function growEase(k: number, overshoot: number): number {
  const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  return e + Math.sin(e * Math.PI) * (overshoot - 1);
}

/** The ease of its shrink into the corner: in-out. */
export function shrinkEase(k: number): number {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
}

/** The padlock pips under the corner cage: how many are broken given the cage's own count and the climax. */
export function pipsBroken(arcBroken: number, finaleBurst: boolean): number {
  return finaleBurst ? 3 : Math.min(3, Math.max(0, arcBroken));
}

/** A pip's swell `ms` after its padlock broke: up to `peak` and back to 1 over `popMs`. */
export function pipPop(ms: number, popMs: number, peak: number): number {
  if (ms < 0 || ms >= popMs) return 1;
  const k = ms / popMs;
  if (k < 0.3) return 1 + (peak - 1) * (k / 0.3);
  return 1 + (peak - 1) * Math.pow(1 - (k - 0.3) / 0.7, 2);
}

/**
 * A pip `ms` after its padlock broke (-1: still shut): its scale while it jolts (rising to `peak` over
 * `smashMs`), or null once it has smashed and is gone. A shut pip is 1.
 */
export function pipSmash(ms: number, smashMs: number, peak: number): number | null {
  if (ms < 0) return 1;
  if (ms >= smashMs) return null;
  const k = ms / Math.max(1, smashMs);
  return 1 + (peak - 1) * (1 - (1 - k) * (1 - k));
}

/** The band strip's faces: the newest `max` freed (journey order kept), and how many more there are. */
export function bandFaces<T>(freed: readonly T[], max: number): { shown: T[]; more: number } {
  const shown = freed.slice(-max);
  return { shown, more: Math.max(0, freed.length - shown.length) };
}
