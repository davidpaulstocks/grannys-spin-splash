/** The boss's one-line view of the skill pass: what the hit landing now does to him, and his hit points. */

import { currentShot } from './currentShot';
import { bossHitFor, type BossHit } from './shotRules';

export { skillHp } from './currentShot';

/** A hit on him: `weak` on the weak point (`scale` its damage, 2 for the very first shot), `body` off it, `open` his guard down. */
export function bossHit(weak: boolean, scale: number, body: number, open: boolean): BossHit {
  return bossHitFor(weak, weak ? scale : body, open, currentShot());
}
