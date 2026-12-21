/** The rules of gifts/ (pure, unit-tested): which blaster comes next, and when a box opens or a card closes. */

import {
  GIFT_OPEN_S,
  GIFT_PRESS_CLOSES_FROM_MS,
  GIFT_REVEAL_MS,
  GIFT_WAIT_MS,
} from '../restore.data';

/** The first blaster on the ladder not yet owned (never skipping one), or null when every one is. */
export function nextGiftId(ladder: readonly string[], owned: readonly string[]): string | null {
  return ladder.find((id) => !owned.includes(id)) ?? null;
}

/** `owned` with `gunId` added once. */
export function withOwned(owned: readonly string[], gunId: string): string[] {
  return owned.includes(gunId) ? [...owned] : [...owned, gunId];
}

/** How many gifts a place hands out: the Garden's first padlock and every place's finale. */
export function giftsInPlace(placeIndex: number): number {
  return placeIndex === 0 ? 2 : 1;
}

/** True when `waterSeconds` of water, or `waitedMs` of being left alone, open the box. */
export function boxOpens(waterSeconds: number, waitedMs: number): boolean {
  return waterSeconds >= GIFT_OPEN_S || waitedMs >= GIFT_WAIT_MS;
}

/** The box's fill, 0 to 1, for the swell and the wobble. */
export function boxProgress(waterSeconds: number): number {
  return Math.min(1, Math.max(0, waterSeconds / GIFT_OPEN_S));
}

/** True when the card has been up long enough to close by itself, or when a press closes it. */
export function cardCloses(shownMs: number, pressed: boolean): boolean {
  if (shownMs >= GIFT_REVEAL_MS) return true;
  return pressed && shownMs >= GIFT_PRESS_CLOSES_FROM_MS;
}
