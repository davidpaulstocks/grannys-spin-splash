/** Where the idle hint points: the musician nearest Granny, else the empty chair, else the middle of the stage. */

import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';

/** Distance above the view's middle the fallback point sits, px. */
const FALLBACK_LIFT = 60;

/** The point the hand should press now. */
export function idleAimTarget(kit: ConcertKit): { x: number; y: number } {
  let best: { x: number; y: number } | null = null;
  for (const s of kit.wall.spinners) if (best === null || s.y > best.y) best = { x: s.x, y: s.y };
  if (best) return best;
  const chair = kit.ghost.aimPoints[0];
  if (chair) return { x: chair.x, y: chair.y };
  return { x: view.centreX, y: view.centreY - FALLBACK_LIFT };
}
