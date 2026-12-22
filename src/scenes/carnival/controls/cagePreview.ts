/** The lit cage as a shot's target (pure, unit-tested): the line and its ring end on the middle of the cage, and the cage wears the lock brackets. */

import { CAGE_HIT_ID } from '../HittableBuilder';
import type { AimEntry } from './aimRules';
import type { Preview } from './previewRules';
import type { Pt } from './slingRules';

/** The visible cage is about this share of its (grown) hit radius, for the brackets. */
const CAGE_BODY_SHARE = 0.7;

/** The cage the plan pulled the line onto: where its middle is and how far its hit-box reaches. */
export interface CagePoint {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The preview of a line turned onto the cage: it runs to the cage's middle (not the edge of its hit circle) and the ring stands there. */
export function cagePreview(origin: Pt, cage: CagePoint): Preview {
  const end = { x: cage.x, y: cage.y };
  return { points: [origin, end], end, hit: null, bounced: false };
}

/** The cage as an aim entry, so the lock-on brackets close around the whole cage. */
export function cageEntry(cage: CagePoint): AimEntry {
  return {
    id: CAGE_HIT_ID,
    t: { x: cage.x, y: cage.y, r: cage.r, body: cage.r * CAGE_BODY_SHARE },
  };
}
