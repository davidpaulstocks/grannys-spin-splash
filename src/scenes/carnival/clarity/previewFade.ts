/** The short aim preview (pure, unit-tested): how much of each bead of the arc shows. */

import { PREVIEW } from './clarity.data';
import { clear } from './clarityFlag';

const unit = (k: number): number => Math.max(0, Math.min(1, k));

/** A bead's strength (0 to `PREVIEW.boost`) `f` of the way along, `shots` thrown so far this session. */
export function beadShare(f: number, shots: number): number {
  const near = 1 - unit((f - PREVIEW.whole) / (PREVIEW.gone - PREVIEW.whole));
  const early =
    1 - unit((shots - PREVIEW.fadeFromShot) / (PREVIEW.hideAtShot - PREVIEW.fadeFromShot));
  return near * early * PREVIEW.boost;
}

/** Shots of the session: kept from one world to the next. */
export const session = { shots: 0 };

/** The preview's one hook: 1 with the feature off. */
export const previewShare = (f: number): number =>
  clear('aimpreview') ? beadShare(f, session.shots) : 1;
