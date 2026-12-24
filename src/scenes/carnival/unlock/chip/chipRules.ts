/**
 * The upgrade chip's pure rules (unit-tested in `tests/unit/powerChip.test.ts`): whether a launcher is a
 * step up, the POWER number shown as it rolls from the old launcher's to the new one's, the "+N" and its
 * life, the growing ring, the arrow's hop, the pop and the chip's scale beside the name's.
 */

import { CHIP } from './chip.data';

/** A smooth ease out, 0 to 1. */
function easeOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) * (1 - c);
}

/** A back ease out (overshoots a little before it settles), 0 to 1. */
function backOut(t: number, s = 1.7): number {
  const c = Math.min(1, Math.max(0, t)) - 1;
  return 1 + c * c * ((s + 1) * c + s);
}

/** A chip shows only for a step up: the new launcher's POWER above the old one's. */
export function chipShows(oldPower: number, newPower: number): boolean {
  return Number.isFinite(oldPower) && Number.isFinite(newPower) && newPower > oldPower;
}

/** The POWER number shown `ms` after the catch: the old one, rolling up to the new one, then the new one. */
export function chipPower(oldPower: number, newPower: number, ms: number): number {
  const k = easeOut((ms - CHIP.rollFromMs) / CHIP.rollMs);
  return Math.round(oldPower + (newPower - oldPower) * k);
}

/** When the roll ends and "+N" pops, ms after the catch. */
export function plusAtMs(): number {
  return CHIP.rollFromMs + CHIP.rollMs;
}

/** The "+N" beside it `ms` after the catch: its amount, and how it is drawn (scale 0: not shown). */
export function chipPlus(
  oldPower: number,
  newPower: number,
  ms: number,
): { amount: number; scale: number; alpha: number } {
  const amount = Math.max(0, Math.round(newPower - oldPower));
  const t = ms - plusAtMs();
  if (t < 0 || t >= CHIP.plusMs) return { amount, scale: 0, alpha: 0 };
  const pop = t < CHIP.plusPopMs ? CHIP.plusPop - (CHIP.plusPop - 1) * (t / CHIP.plusPopMs) : 1;
  const left = CHIP.plusMs - t;
  return { amount, scale: pop, alpha: left < CHIP.plusFadeMs ? left / CHIP.plusFadeMs : 1 };
}

/** The ring's radius `ms` after the catch: from the old size to the new, overshooting a little. */
export function ringRadius(ms: number): number {
  return CHIP.ringFromPx + (CHIP.ringToPx - CHIP.ringFromPx) * backOut(ms / CHIP.ringMs);
}

/** The arrow's hop `ms` after the catch (up is negative), once. */
export function arrowHop(ms: number): number {
  if (!(ms >= 0) || ms >= CHIP.hopMs) return 0;
  return -CHIP.hopPx * Math.sin((ms / CHIP.hopMs) * Math.PI);
}

/** The chip's pop-in scale `ms` after the catch. */
export function chipPop(ms: number): number {
  return CHIP.popFrom + (1 - CHIP.popFrom) * backOut(ms / CHIP.popMs);
}

/** The chip's scale beside the name drawn at `nameScale`: its own size when the name is at `dockedScale`. */
export function chipScale(nameScale: number, dockedScale: number): number {
  return dockedScale > 0 ? Math.max(0, nameScale) / dockedScale : 1;
}
