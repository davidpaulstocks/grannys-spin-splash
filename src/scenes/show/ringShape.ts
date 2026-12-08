/**
 * The geometry of a musician's gesture ring (pure, unit-tested): which arcs a ring is made of and
 * how a clockwise fill is clipped to them. A held or tapped musician's ring is a whole circle; a
 * swept one is two arcs with gaps at left and right, like quotation marks round the instrument.
 */

import type { Gesture } from './gestures';

const TURN = Math.PI * 2;
/** Where a fill starts: the top of the ring, going clockwise. */
export const FILL_START = -Math.PI / 2;
/** Half the width of a swept ring's gaps at left and right, in radians. */
export const SWEEP_GAP_HALF = (28 * Math.PI) / 180;

/** An arc from `from` to `to` radians, clockwise, with `from` less than `to`. */
export interface Arc {
  readonly from: number;
  readonly to: number;
}

/** The arcs a gesture's ring is made of: a whole circle, or for a sweep the bottom and top arcs between the gaps. */
export function arcsFor(gesture: Gesture): readonly Arc[] {
  if (gesture !== 'sweep') return [{ from: 0, to: TURN }];
  return [
    { from: SWEEP_GAP_HALF, to: Math.PI - SWEEP_GAP_HALF },
    { from: Math.PI + SWEEP_GAP_HALF, to: TURN - SWEEP_GAP_HALF },
  ];
}

/** The pieces of `arcs` covered by a clockwise fill of `share` (0 to 1) of the circle, starting at the top. */
export function fillPieces(arcs: readonly Arc[], share: number): Arc[] {
  const length = Math.min(1, Math.max(0, share)) * TURN;
  if (length <= 0) return [];
  // The fill as intervals in [0, TURN): angles measured from the east, clockwise.
  const start = ((FILL_START % TURN) + TURN) % TURN;
  const spans: Arc[] =
    start + length <= TURN
      ? [{ from: start, to: start + length }]
      : [
          { from: start, to: TURN },
          { from: 0, to: start + length - TURN },
        ];
  const pieces: Arc[] = [];
  for (const arc of arcs) {
    for (const span of spans) {
      const from = Math.max(arc.from, span.from);
      const to = Math.min(arc.to, span.to);
      if (to - from > 1e-6) pieces.push({ from, to });
    }
  }
  return pieces;
}

/** The beat flash of a struck instrument's tap mark lasts while the beat is within this share of a beat. */
export const MARK_FLASH_SPAN = 0.2;
/** The mark's alpha at rest and the scale it swells by at the beat. */
export const MARK_REST_ALPHA = 0.3;
export const MARK_SWELL = 0.25;

/** How strongly the tap mark flashes at beat phase `phase` (0 to 1): 1 on the beat, falling to 0 at MARK_FLASH_SPAN either side. */
export function markFlash(phase: number): number {
  const p = phase - Math.floor(phase);
  const off = Math.min(p, 1 - p);
  return Math.max(0, 1 - off / MARK_FLASH_SPAN);
}

/** The four quarter points of a tapped musician's ring, as angles. */
export const NOTCH_ANGLES: readonly number[] = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
