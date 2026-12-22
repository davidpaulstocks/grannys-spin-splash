/** Where the props stand (pure): the first free spot on an edge strip, clear of every keep-clear zone and of each other. */

import type { Zone } from '../rails/railRules';
import type { Box } from '../hidden/hiddenRules';
import { FIXTURE_PAD } from './fixture.data';

/** An axis-aligned footprint: centre and half sizes. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly hw: number;
  readonly hh: number;
}

/** A place a fixture may stand: a side, how far its centre is from that side's edge, and its centre's height above the floor line. */
export interface Slot {
  readonly side: 'left' | 'right';
  readonly fromEdge: number;
  readonly up: number;
}

export interface FixtureWant {
  readonly id: string;
  readonly hw: number;
  readonly hh: number;
  readonly slots: readonly Slot[];
}

/** Does the rectangle come within `pad` of the zone's circle? */
export function rectHitsZone(r: Rect, z: Zone, pad = FIXTURE_PAD): boolean {
  const nx = Math.max(r.x - r.hw, Math.min(z.x, r.x + r.hw));
  const ny = Math.max(r.y - r.hh, Math.min(z.y, r.y + r.hh));
  return Math.hypot(nx - z.x, ny - z.y) < z.r + pad;
}

/** Do two footprints come within `pad` of each other? */
export function rectsOverlap(a: Rect, b: Rect, pad = FIXTURE_PAD): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + pad && Math.abs(a.y - b.y) < a.hh + b.hh + pad;
}

/** The footprint a slot gives a want, `up` px above the floor line of `box`. */
export function footprintAt(box: Box, want: FixtureWant, slot: Slot): Rect {
  const x = slot.side === 'left' ? box.left + slot.fromEdge : box.right - slot.fromEdge;
  return { x, y: box.bottom - slot.up, hw: want.hw, hh: want.hh };
}

/** A footprint may reach this far under the floor line (the blaster's strip). */
const FLOOR_SLACK_PX = 0;

function fits(box: Box, r: Rect): boolean {
  return (
    r.x - r.hw >= box.left &&
    r.x + r.hw <= box.right &&
    r.y - r.hh >= box.top &&
    r.y + r.hh <= box.bottom + FLOOR_SLACK_PX
  );
}

/**
 * Places each want, in order, at its first slot that fits inside `box`, clears every zone and
 * does not touch a footprint already taken. A want with no free slot gets null (it is left out).
 */
export function placeFixtures(
  box: Box,
  zones: readonly Zone[],
  taken: readonly Rect[],
  wants: readonly FixtureWant[],
): Record<string, Rect | null> {
  const out: Record<string, Rect | null> = {};
  const used: Rect[] = [...taken];
  for (const w of wants) {
    out[w.id] = null;
    for (const s of w.slots) {
      const r = footprintAt(box, w, s);
      if (!fits(box, r)) continue;
      if (zones.some((z) => rectHitsZone(r, z))) continue;
      if (used.some((u) => rectsOverlap(r, u))) continue;
      out[w.id] = r;
      used.push(r);
      break;
    }
  }
  return out;
}
