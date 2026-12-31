/** The boss's one-line view of the skill pass: what the hit landing now does to him, and his hit points. */

import { onWeakPoint } from '../bossRules';
import { activeDuel } from '../duel/duelSeam';
import { currentShot } from './currentShot';
import { bossHitFor, type BossHit } from './shotRules';

export { skillHp } from './currentShot';

/** His attack rhythm as a hit sees it: whether his guard is down, and the counter a hit during a big attack's wind-up earns. */
export interface BossGuard {
  readonly open: boolean;
  counter(damage: number, px: number, py: number): number;
}

/** A hit on the weak point counts this far out from its ring (a little generous). */
const WEAK_SLACK = 1.15;

/**
 * A hit at (px, py) on him: on the weak point `wp` it does `scale` (2 for the very first shot), off
 * it `body`; `g` is his guard and big attacks (a counter adds its bonus to the damage).
 */
export function bossHit(
  wp: { x: number; y: number; r: number },
  px: number,
  py: number,
  scale: number,
  body: number,
  g: BossGuard,
): BossHit {
  const weak = onWeakPoint(wp, px, py, WEAK_SLACK);
  // In a duel it only says where it landed: the duel decides what it takes, and what answers a lunge.
  if (activeDuel()) return { damage: weak ? scale : body, weak, tink: false };
  const r = bossHitFor(weak, weak ? scale : body, g.open, currentShot());
  const bonus = g.counter(r.damage, px, py);
  return bonus > 0 ? { ...r, damage: r.damage + bonus } : r;
}
