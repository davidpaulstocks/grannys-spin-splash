/** Where a won launcher is held up before it flies to Granny (pure): beside the singer in the wrap-up, between its padlock and the sky in play. */

import { PADLOCK_SHOW, PRIZE_SHOW } from './prizeRules';

/** A launcher the pick's card has already flown into her hands (`pick/pickHandoff.ts`). */
export { takePickLanding } from '../pick/pickHandoff';

interface ViewLike {
  readonly portrait: boolean;
  readonly centreX: number;
  readonly centreY: number;
  readonly width: number;
  readonly height: number;
}

/** The spot and the picture's width, px. */
export function heldSpot(
  rescue: boolean,
  from: { readonly x: number; readonly y: number },
  b: { readonly top: number; readonly bottom: number },
  v: ViewLike,
): { x: number; y: number; w: number } {
  if (rescue) {
    const side = PRIZE_SHOW.side[v.portrait ? 'portrait' : 'landscape'];
    return { x: v.centreX + side, y: v.centreY - PRIZE_SHOW.lift, w: PRIZE_SHOW.heldPx };
  }
  const k = PADLOCK_SHOW.towardCentre;
  const mid = { x: v.centreX, y: b.top + (b.bottom - b.top) * 0.42 };
  const w = Math.min(
    PADLOCK_SHOW.heldMaxPx,
    Math.max(PADLOCK_SHOW.heldMinPx, Math.min(v.width, v.height) * PADLOCK_SHOW.heldShare),
  );
  return { x: from.x + (mid.x - from.x) * k, y: from.y + (mid.y - from.y) * k, w };
}
