/**
 * Where the pick's two cards and the draining bar sit (pure, unit-tested in `tests/unit/pickLayout.test.ts`):
 * side by side in the middle of the screen, as big as the design asks, kept clear of every HUD box
 * (`hudRects`) and no lower than a little past the play line, so the launcher they fly into stays in sight.
 */

import { hudRects, type HudRect, type HudView } from '../hud/hudLayout';
import { playLineFor } from '../playArea';
import { PICK } from './pick.data';

/** The view as the layout needs it. */
export interface PickView extends HudView {
  readonly width: number;
  readonly height: number;
}

export interface PickLayout {
  /** The left and right cards (top-left corner, size). */
  readonly cards: readonly [HudRect, HudRect];
  /** The draining bar under them. */
  readonly timer: HudRect;
}

const overlapsX = (a: HudRect, x0: number, x1: number, air: number): boolean =>
  a.x < x1 + air && x0 < a.x + a.w + air;

/** The cards and the bar for view `v`. */
export function pickLayout(v: PickView): PickLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const gap = PICK.gap[k];
  const midX = (v.left + v.right) / 2;
  // As wide as the design asks, never so wide the pair leaves less than 24 px a side.
  const w = Math.min(PICK.cardW[k], (v.width - gap - 48) / 2);
  const x0 = midX - gap / 2 - w;
  const x1 = midX + gap / 2 + w;
  // The highest the cards may start: under every HUD box that shares their columns.
  let top = v.top + 24;
  for (const r of hudRects(v)) {
    if (overlapsX(r.rect, x0, x1, PICK.hudAir))
      top = Math.max(top, r.rect.y + r.rect.h + PICK.hudAir);
  }
  const bottomMax = playLineFor(v.top, v.height, v.portrait) + v.height * PICK.belowPlayLine;
  const room = bottomMax - top - PICK.timerGap - PICK.timerH;
  const h = Math.max(PICK.minCardH, Math.min(PICK.cardH[k], room));
  const y = top + Math.max(0, (room - h) / 2);
  const cards: [HudRect, HudRect] = [
    { x: x0, y, w, h },
    { x: midX + gap / 2, y, w, h },
  ];
  const tw = Math.min(PICK.timerW, x1 - x0);
  const timer = { x: midX - tw / 2, y: y + h + PICK.timerGap, w: tw, h: PICK.timerH };
  return { cards, timer };
}

/** The card (0 left, 1 right) whose box, grown by `slop`, holds (x, y); null for neither. */
export function cardAt(
  cards: readonly [HudRect, HudRect],
  x: number,
  y: number,
  slop: number = PICK.slopPx,
): 0 | 1 | null {
  for (const i of [0, 1] as const) {
    const c = cards[i];
    if (x >= c.x - slop && x <= c.x + c.w + slop && y >= c.y - slop && y <= c.y + c.h + slop)
      return i;
  }
  return null;
}
