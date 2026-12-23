/** What the water does to a heart balloon: the splash, the chain and a little pay (splash everything). */

import { SOAK_HIT_GOLD } from '../splash.data';
import type { JeopardyHost } from './jeopardyHost';

const HEART_BLOOD = 0xe0344f;
const HIT_DROPS = 10;

/** The water hit the heart balloon at (x, y): it splashes, counts in the chain and pays a little. */
export function heartSplash(h: JeopardyHost, x: number, y: number): void {
  h.fx.splash(x, y, HIT_DROPS, 1.2, HEART_BLOOD);
  h.hits.railHit(null, x, y);
  h.hits.pay(SOAK_HIT_GOLD, x, y);
}
