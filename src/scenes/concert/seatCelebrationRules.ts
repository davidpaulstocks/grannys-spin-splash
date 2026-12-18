/** The celebration's pure parts: where its pieces fly and how many a device gets. */

import { SEAT_CELEBRATION as C } from './seatCelebration.data';

const TWO_PI = Math.PI * 2;

/** Spark and coin angles, evenly round (pure, so a test can read them). */
export function burstAngles(count: number, turn = 0): number[] {
  return Array.from({ length: count }, (_, i) => turn + (TWO_PI * i) / Math.max(1, count));
}

/** How many sparks and coins a phone gets against a computer. */
export function burstCounts(lowPower: boolean): { sparks: number; coins: number } {
  return lowPower
    ? { sparks: Math.ceil(C.sparks / 2), coins: Math.ceil(C.coins / 2) }
    : { sparks: C.sparks, coins: C.coins };
}
