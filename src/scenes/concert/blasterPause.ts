/**
 * The charging pause after a blaster purchase (pure rules, plus one remembered time so the pause
 * survives the scene being rebuilt by a turned window) and the cap on a saved bank at load.
 */

import type { SaveData } from '../../types/save';
import { BANK_CAP_PRICES, BLASTER_PAUSE_MS } from './blasterPause.data';

/** Milliseconds of pause left `sinceMs` after a purchase (0 when over, or when none was made). */
export function pauseLeftMs(sinceMs: number | null, pauseMs: number = BLASTER_PAUSE_MS): number {
  if (sinceMs === null || sinceMs < 0) return 0;
  return Math.max(0, pauseMs - sinceMs);
}

/** How far through the pause (0 just bought, 1 over). */
export function pauseShare(sinceMs: number | null, pauseMs: number = BLASTER_PAUSE_MS): number {
  if (sinceMs === null) return 1;
  return Math.min(1, Math.max(0, sinceMs / pauseMs));
}

/** True while the next crate is still charging. */
export function isPaused(sinceMs: number | null, pauseMs: number = BLASTER_PAUSE_MS): boolean {
  return pauseLeftMs(sinceMs, pauseMs) > 0;
}

/** Ms a blaster prize must wait before it may land: what is left of the pause since the last blaster (0 when none, or when the prize holds no blaster). */
export function prizeBlasterWaitMs(holdsBlaster: boolean, sinceMs: number | null): number {
  return holdsBlaster ? pauseLeftMs(sinceMs) : 0;
}

let lastBoughtAt: number | null = null;
let lastPaidAt: number | null = null;

/** Notes that a blaster landed at wall-clock time `now` (ms): bought, or given by a place's treasure chest. */
export function markBlasterBought(now: number): void {
  lastBoughtAt = now;
}

/** Notes that a blaster was bought with coins at `now` (ms): it also holds the next crate back, and a chest must not land on it. */
export function markPaidBlasterBought(now: number): void {
  lastBoughtAt = now;
  lastPaidAt = now;
}

/** Time since the last blaster bought with coins this page load, or null when none (the chest's guard). */
export function sincePaidBlaster(now: number): number | null {
  return lastPaidAt === null ? null : now - lastPaidAt;
}

/** Time since the last purchase this page load, or null when none. */
export function sinceBlasterBought(now: number): number | null {
  return lastBoughtAt === null ? null : now - lastBoughtAt;
}

/** Forgets the last purchase (tests). */
export function resetBlasterPause(): void {
  lastBoughtAt = null;
  lastPaidAt = null;
}

/** The bank after the load cap: never raised, and cut only when above `BANK_CAP_PRICES` times the next blaster's price (null price: unchanged). */
export function cappedBank(vault: number, nextPrice: number | null): number {
  if (nextPrice === null) return vault;
  return Math.min(vault, Math.floor(nextPrice * BANK_CAP_PRICES));
}

let capped = false;

/** The save with its bank capped, the first time this page load asks (a later ask, or a test save, returns it unchanged). */
export function capBankOnLoad(save: SaveData, nextPrice: number | null, skip: boolean): SaveData {
  if (capped || skip) return save;
  capped = true;
  const vault = cappedBank(save.vault, nextPrice);
  return vault === save.vault ? save : { ...save, vault };
}

/** Forgets that the cap ran (tests). */
export function resetBankCap(): void {
  capped = false;
}
