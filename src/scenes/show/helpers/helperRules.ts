/**
 * Helpers (report A, 2026-12-14): every bandleader already rescued (three stars) pitches in at
 * the Kitchen and every place after it. Each one, from its spot in the rescued row, lobs a drop
 * of water at the quietest instrument every 1.2 seconds. Pure, so it is unit-tested.
 */

/** How often a helper throws, ms. */
export const HELPER_EVERY_MS = 1200;
/** Speed one helper's drop gives an instrument (a tap gives 55; full speed is 100). Retune from recordings. */
export const HELPER_FILL = 14;
/** At most this many throw at once: the most recently rescued. */
export const HELPER_CAP = 6;
/** A drop's flight, ms, and how high its arc rises, px. */
export const DROP_MS = 380;
export const DROP_ARC_PX = 70;

/** How many helpers a show has: none in the Garden (place index 0) or the Grand Finale, else the rescued, capped. */
export function helperCount(placeIndex: number, rescued: number): number {
  if (placeIndex < 1) return 0;
  return Math.min(HELPER_CAP, Math.max(0, rescued));
}

/** The Concert's helpers: every freed bandleader of another place helps, in the Garden too on a return, up to the cap. */
export function concertHelperCount(rescuedElsewhere: number): number {
  return Math.min(HELPER_CAP, Math.max(0, Math.floor(rescuedElsewhere)));
}

/** The quietest instrument that can take water: not held by a Dry-ling or a visitor, and not already at full. */
export function quietest<T extends { readonly speed: number; readonly blocked: boolean }>(
  items: readonly T[],
  full: number,
): T | null {
  let best: T | null = null;
  for (const it of items) {
    if (it.blocked || it.speed >= full) continue;
    if (best === null || it.speed < best.speed) best = it;
  }
  return best;
}

/** The ms at which helper `i` of `n` next throws, staggered so they do not all fire at once. */
export function throwOffset(i: number, n: number): number {
  return n <= 0 ? 0 : (i / n) * HELPER_EVERY_MS;
}
