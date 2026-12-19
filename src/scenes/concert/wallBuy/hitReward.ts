/** The reward for a seat bought off the target: the toast, the coins back and the funnel event. */

import type Phaser from 'phaser';

import { chairZone } from '../../../systems/funnel';
import type { ConcertBank } from '../ConcertBank';
import { zoneToast } from './BullseyeFx';
import { perfectRefund } from './ghostCatch';
import type { GhostBuy } from './GhostBuy';
import { notePaid, paidIn, stackedBonus, zoneBonus } from './bullseyeRules';

/**
 * How central the hit was decides the toast and the coins back (the zone's share of the price,
 * capped per place); a perfect catch never pays on top of it, only the better of the two.
 */
export function rewardHit(
  scene: Phaser.Scene,
  bank: ConcertBank,
  placeId: string,
  ghost: GhostBuy,
  price: number,
  at: { x: number; y: number },
  radius: number,
): void {
  const perfect = ghost.takeResult() === 'perfect';
  const zone = ghost.takeZone() ?? 'good';
  const coins = stackedBonus(
    zoneBonus(price, zone, paidIn(placeId)),
    perfect ? perfectRefund(price) : 0,
  );
  if (coins > 0) {
    bank.give(coins);
    notePaid(placeId, coins);
  }
  zoneToast(scene, at, zone, radius);
  chairZone(zone);
  if (perfect) ghost.perfectFx(at);
}
