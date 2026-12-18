/** What the Concert's scene needs from its economy (`CONCERT_ECONOMY` in `concertEconomy.ts` is the real one). */

export interface ConcertEconomy {
  /** The price of seat number `seat` (2 is the first seat bought) in the place `placeId`. */
  seatPrice(placeId: string, seat: number): number;
  /** What every coin the place's band pays is multiplied by (the per-place scale). */
  incomeScale(placeId: string): number;
  /** The price of blaster rung `rung` (1 and up; the rung is its index on the ladder). */
  blasterPrice(rung: number): number;
  /** The price of the helper upgrade from `level` to `level + 1` while in the place `placeId`. */
  helperPrice(placeId: string, level: number): number;
}
