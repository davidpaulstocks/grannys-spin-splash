/** The minions' small rules (pure over their inputs, unit-tested): the switch, size and the entrance pop. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { MINIONS_ON, MINIONS_PARAM, MINION_SIZE, POP } from './minions.data';

export function minionsFor(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return MINIONS_ON && !(links && new URLSearchParams(search).get(MINIONS_PARAM) === '0');
}

let forced: boolean | null = null;
/** For the tests that hold the old numbers (null: the real switch). */
export const forceMinions = (on: boolean | null): void => {
  forced = on;
};
export const minionsNow = (): boolean => (forced !== null ? forced : minionsFor());

/** A minion's size: `raw` is its table size for the view, `now` what the place already gives it; never smaller than `now`. */
export function minionSize(raw: number, now: number, portrait: boolean): number {
  if (!minionsNow()) return now;
  const k = portrait ? 'portrait' : 'landscape';
  const want = Math.min(
    Math.max(raw, MINION_SIZE.cap[k]),
    Math.max(raw * MINION_SIZE.boost[k], MINION_SIZE.floor[k]),
  );
  return Math.max(now, want);
}

/** The body's scale multiplier `age` seconds after arriving: a small start, an overshoot, then 1. */
export function popScale(age: number): number {
  if (!minionsNow() || age >= POP.seconds) return 1;
  const t = Math.max(0, age) / POP.seconds;
  const c = POP.overshoot;
  const back = 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  return POP.fromShare + (1 - POP.fromShare) * back;
}
