/** One throw, one arc (pure, unit-tested): its drawn lift goes up once and comes down once, however its creature moves. */

import { ONE_ARC } from './freeaim.data';
import { fixesOn } from './freeaimRules';

/** Below this change a lift counts as steady, px. */
const STEADY_PX = 0.4;

interface ArcMemory {
  lift: number;
  falling: boolean;
}
const memory = new WeakMap<object, ArcMemory>();

/**
 * The lift to draw for flight `key` this frame, `raw` being what the flight's rules say. While the arc is still rising it may not
 * dip back; the first real fall ends the climb for good, and from then on it may only go on falling. A chase that stretches or
 * turns the way (a flier moving away, the lean onto the lawn changing its mind) then no longer lifts the bomb a second time.
 */
export function arcOnce(key: object, raw: number): number {
  if (!ONE_ARC || !fixesOn()) return raw;
  const m = memory.get(key);
  if (!m) {
    memory.set(key, { lift: raw, falling: false });
    return raw;
  }
  let lift = raw;
  if (m.falling) lift = Math.min(raw, m.lift);
  else if (raw < m.lift - STEADY_PX) m.falling = true;
  else lift = Math.max(raw, m.lift);
  m.lift = lift;
  return lift;
}
