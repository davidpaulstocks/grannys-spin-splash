/**
 * The shop's bar in a chest place (one swap in `LauncherShop.update`): instead of the bank against the
 * price, it shows the place's stage (`chestStageShare`): one third at padlock one, two thirds at padlock
 * two, the gold earned since filling the stage's own third, full only as the villain's chest opens. Session
 * state only (the round, the padlocks counted, the gold at the last one), never saved.
 */

import type { ScenePieces } from '../sceneHosts';
import { chestHoldsAt, chestStageShare } from './chestRules';

export { chestHoldsAt };

const track = { round: -1, next: '', base: 0, locks: -1, goldAt: 0 };
let opening = false;

/** The chest is opening: the bar shows full until the purchase empties it. */
export function setChestOpening(on: boolean): void {
  opening = on;
}

/** The bar's share for `next` (whose plain share is `share`), in a chest place by stage, else `share`. */
export function chestBarShare(
  p: ScenePieces,
  share: number,
  next: string | null,
  price: number,
): number {
  if (!next || !chestHoldsAt(p.placeId, next)) return share;
  const s = p.state;
  const broken = p.arc()?.broken ?? 0;
  if (track.round !== s.round || track.next !== next) {
    // A new round, or the launcher just bought: the stages count from here.
    track.round = s.round;
    track.next = next;
    track.base = broken;
    track.locks = 0;
    track.goldAt = s.roundGold;
  }
  const locks = Math.max(0, broken - track.base);
  if (locks !== track.locks) {
    track.locks = locks;
    track.goldAt = s.roundGold;
  }
  return chestStageShare(locks, s.roundGold - track.goldAt, price, opening);
}
