/** Pure rules of the one-thumb control: when a flowing aim counts as a new press, and the contact-time pressure. */

import { THUMB_ENTER_GAP_MS, THUMB_REENTER_MS } from './thumb.data';
import type { Disc, Pt } from './touchRules';

/** The id of the first disc whose body holds the point, or -1. */
export function discUnder(at: Pt, discs: readonly (Disc & { readonly id: number })[]): number {
  let best = -1;
  let bestGap = Infinity;
  for (const d of discs) {
    const gap = Math.hypot(at.x - d.x, at.y - d.y) - d.r;
    if (gap <= 0 && gap < bestGap) {
      bestGap = gap;
      best = d.id;
    }
  }
  return best;
}

/** What the thumb remembers between frames to tell a new landing from the same one. */
export interface EntryMemory {
  /** The instrument the aim was on last frame (-1: none). */
  on: number;
  /** When the last entry press went out. */
  lastPressAt: number;
  /** When each instrument was last left, ms. */
  readonly leftAt: Map<number, number>;
}

/** A fresh memory. */
export function newEntryMemory(): EntryMemory {
  return { on: -1, lastPressAt: -Infinity, leftAt: new Map() };
}

/**
 * One frame. While the water flows (`flowing`), the aim newly landing on an instrument it was not
 * on last frame is a press; never twice in THUMB_ENTER_GAP_MS, and an instrument just left is not
 * entered again within THUMB_REENTER_MS. Returns the id to press, or -1.
 */
export function entryPress(mem: EntryMemory, under: number, flowing: boolean, now: number): number {
  const was = mem.on;
  if (was !== under && was >= 0) mem.leftAt.set(was, now);
  mem.on = under;
  if (!flowing || under < 0 || under === was) return -1;
  if (now - mem.lastPressAt < THUMB_ENTER_GAP_MS) return -1;
  if (now - (mem.leftAt.get(under) ?? -Infinity) < THUMB_REENTER_MS) return -1;
  mem.lastPressAt = now;
  return under;
}
