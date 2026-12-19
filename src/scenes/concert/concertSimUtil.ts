import { HELPER_MAX_LEVEL } from './concertEconomy.data';
import { chairTip } from './mercy/stallRules';

/** The helper level in the place with index `place`: one step per place freed, up to the cap (no purchase). */
export function helperLevel(place: number): number {
  return Math.min(HELPER_MAX_LEVEL, place);
}

/** A small seeded random source (mulberry32), so the simulation is the same every run. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The coins a stuck newcomer is tipped for the next chair (stallRules.chairTip): 0 for any other player. */
export function newcomerTip(
  newcomer: boolean,
  place: number,
  outOfReachS: number,
  bank: number,
  price: number,
): number {
  return newcomer ? chairTip(place, outOfReachS * 1000, bank, price) : 0;
}
