/** The deep Garden's lawn read from the stage itself (pure, unit-tested). */

import { DEEP } from './deepGarden.data';
import { FENCE, FLOOR } from './diorama.data';
import { seenY, stageFor } from './dioramaRules';
import { MID, eyeDistance } from '../project';

export interface LawnShares {
  readonly foot: number;
  readonly strike: number;
}

/**
 * Where the fence's foot stands on the screen, and the height a full pull strikes on it, as shares of the view's height from its top,
 * read from the same stage the diorama builds (the eye at rest): so the ring, the landing mark and the meter's rows can never drift
 * from the lawn that is drawn.
 */
export function lawnShares(
  width: number,
  height: number,
  top: number,
  play: number,
  fenceZ: number = height > width ? FLOOR.fence.tall : FLOOR.fence.wide,
): LawnShares {
  const tall = height > width;
  const s = stageFor(width, height, eyeDistance(height), MID.y - play);
  const footY = MID.y - seenY(s, s.floorY, fenceZ);
  const foot = (footY - top) / height;
  const fenceH = (tall ? FENCE.tall : FENCE.wide).h;
  return { foot, strike: foot - (tall ? DEEP.strikeUp.tall : DEEP.strikeUp.wide) * fenceH };
}
