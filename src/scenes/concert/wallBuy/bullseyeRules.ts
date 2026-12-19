/** The target's zones and what each pays back (pure, unit-tested). */

import { PLACE_CAP_SEATS, ZONE_BULLSEYE, ZONE_GREAT, ZONE_SHARE } from './bullseye.data';

export type BullseyeZone = 'bullseye' | 'great' | 'good';

/** Which zone a hit at offset (dx, dy) from the centre of a target of `radius` lands in; past the rim is still GOOD. */
export function hitZone(dx: number, dy: number, radius: number): BullseyeZone {
  if (radius <= 0) return 'good';
  const share = Math.hypot(dx, dy) / radius;
  if (share <= ZONE_BULLSEYE) return 'bullseye';
  return share <= ZONE_GREAT ? 'great' : 'good';
}

/** The share of the price a zone pays back. */
export function bonusShare(zone: BullseyeZone): number {
  return ZONE_SHARE[zone];
}

/** The zone of a hit at `at` (null: unknown, so GOOD) against a target at `centre`. */
export function zoneOfHit(
  at: { x: number; y: number } | null,
  centre: { x: number; y: number },
  radius: number,
): BullseyeZone {
  return at ? hitZone(at.x - centre.x, at.y - centre.y, radius) : 'good';
}

/**
 * Coins paid back for a seat of `price` bought in `zone` when `paid` coins of bonus have been paid
 * in this place already: the zone's share, never past three seats' worth in total, at least 0.
 */
export function zoneBonus(price: number, zone: BullseyeZone, paid: number): number {
  const wanted = Math.round(price * bonusShare(zone));
  const room = Math.max(0, price * PLACE_CAP_SEATS - paid);
  return Math.max(0, Math.min(wanted, Math.floor(room)));
}

/** The better of two refunds: a perfect catch and a zone never both pay. */
export function stackedBonus(zoneCoins: number, perfectCoins: number): number {
  return Math.max(zoneCoins, perfectCoins);
}

const purse = new Map<string, number>();

/** Bonus coins paid so far in a place this session. */
export function paidIn(placeId: string): number {
  return purse.get(placeId) ?? 0;
}

/** Records `coins` of bonus paid in a place. */
export function notePaid(placeId: string, coins: number): void {
  purse.set(placeId, paidIn(placeId) + coins);
}

/** Forgets every purse (tests). */
export function resetPurse(): void {
  purse.clear();
}
