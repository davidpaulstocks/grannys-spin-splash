/**
 * What the Concert's scene needs from its economy. B1 (`concertEconomy.ts`) is being written in
 * parallel; until it lands, `TEMP_CONCERT_ECONOMY` below stands in for it.
 *
 * TEMPORARY STUB: replace `TEMP_CONCERT_ECONOMY` by an object built from B1's `concertEconomy.ts`
 * (one import in ConcertScene.ts) and delete the stub and its table from this file.
 */

export interface ConcertEconomy {
  /** The price of seat number `seat` (2 is the first seat bought) in the place `placeId`. */
  seatPrice(placeId: string, seat: number): number;
  /** What every coin the place's band pays is multiplied by (the per-place scale). */
  incomeScale(placeId: string): number;
}

/** The report's starting table for the Garden's seats 2 to 8 (section 7.2); past its end the last step repeats. */
const TEMP_SEAT_PRICES: readonly number[] = [25, 65, 120, 180, 280, 400, 550];

/** TEMPORARY (see the file's header): the Garden's table for every place, income unscaled. */
export const TEMP_CONCERT_ECONOMY: ConcertEconomy = {
  seatPrice: (_placeId, seat) => {
    const i = Math.max(0, Math.floor(seat) - 2);
    const last = TEMP_SEAT_PRICES.length - 1;
    const step = (TEMP_SEAT_PRICES[last] ?? 0) - (TEMP_SEAT_PRICES[last - 1] ?? 0);
    return (TEMP_SEAT_PRICES[Math.min(i, last)] ?? 0) + Math.max(0, i - last) * step;
  },
  incomeScale: () => 1,
};
