/** The guards on the band strip's tap into the Band (`STRIP_TAP_GUARD`), as pure rules (unit-tested). */

import { STRIP_TAP_GUARD } from './bandStrip.data';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The press zone cut to what lies below the play line at `lineY` (unchanged with the guard off, or when it is all below). */
export function zoneBelowLine(zone: Rect, lineY: number, guard = STRIP_TAP_GUARD): Rect {
  if (!guard.on || !guard.belowPlayLine || zone.y >= lineY) return zone;
  const bottom = zone.y + zone.h;
  const top = Math.min(lineY, bottom);
  return { x: zone.x, y: top, w: zone.w, h: bottom - top };
}

/** Whether a press that began in the zone and was let go `heldMs` later at a point `endedIn` the zone (or not) opens the Band. */
export function tapOpens(
  heldMs: number,
  endedIn: boolean,
  legacyMaxMs: number,
  guard = STRIP_TAP_GUARD,
): boolean {
  if (!guard.on) return heldMs <= legacyMaxMs;
  return endedIn && heldMs <= guard.tapMaxMs;
}

/** Whether the tap may work `playedMs` into the scene for a player who is `firstEver` (in their first-ever session's first world). */
export function tapAllowed(playedMs: number, firstEver: boolean, guard = STRIP_TAP_GUARD): boolean {
  return !guard.on || !firstEver || playedMs >= guard.firstRunLockMs;
}
