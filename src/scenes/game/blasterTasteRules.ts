/**
 * The rules of the blaster taste (`BlasterTaste.ts`), kept free of Phaser so they can be tested:
 * when the bubble sets off, where it is along its drift, and whether the hand has caught it.
 */

/** The bubble sets off this far through a gig. */
export const TASTE_LAUNCH_AT = 0.3;
/** It never sets off with less than this left: the taste and the hand-back must fit before the whistle, ms. */
export const TASTE_MIN_LEFT_MS = 10000;
/** How long the bubble takes to cross the wall, and how long the blaster is held once caught, ms. */
export const TASTE_DRIFT_MS = 7000;
export const TASTE_HOLD_MS = 6000;
/** The hand catches the bubble from this far off, px: generous, since nobody has been told to. */
export const TASTE_CATCH_RADIUS = 95;
const BOB = { px: 26, periodMs: 1600 } as const;
/** The bubble starts and ends this far outside the wall's sides, px. */
const OVERHANG = 40;

export interface TasteArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** True when the bubble should set off now. */
export function tasteShouldLaunch(elapsedMs: number, gigMs: number, leftMs: number): boolean {
  return elapsedMs >= gigMs * TASTE_LAUNCH_AT && leftMs >= TASTE_MIN_LEFT_MS;
}

/** Where the bubble is `ageMs` after setting off: left to right across the wall's middle, bobbing. Null once it has crossed. */
export function tastePoint(area: TasteArea, ageMs: number): { x: number; y: number } | null {
  if (ageMs < 0 || ageMs > TASTE_DRIFT_MS) return null;
  const share = ageMs / TASTE_DRIFT_MS;
  const from = area.x - OVERHANG;
  const to = area.x + area.width + OVERHANG;
  return {
    x: from + (to - from) * share,
    y: area.y + area.height / 2 + Math.sin((ageMs / BOB.periodMs) * Math.PI * 2) * BOB.px,
  };
}

/** True when the hand at `hand` has caught the bubble at `bubble`. */
export function tasteCaught(
  bubble: { x: number; y: number },
  hand: { x: number; y: number },
): boolean {
  return Math.hypot(bubble.x - hand.x, bubble.y - hand.y) <= TASTE_CATCH_RADIUS;
}
