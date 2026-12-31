/** The hit paths' one-line view of the throw landing now (`currentShot`): what a splash takes, what a boss hit pays. */

import { hitCapCut } from '../hitcap/hitCapRules';
export { addSplash } from '../impact/dropRules';
import { blowNow } from '../duel/window/openNow';
import { currentShot } from './currentShot';
import { bossGoldScale, creatureDamage, swoopWeight } from './shotRules';

/** A splash of `base` damage on a creature that takes `total` splashes: a quick lob counts half on a heavy one. */
export function splashDamage(base: number, total: number, shield = 0): number {
  return creatureDamage(base, total, currentShot(), hitCapCut(), shield);
}

/** How much a splash counts toward a swooper's `cap`. */
export function swoopSplash(cap: number): number {
  return swoopWeight(currentShot(), cap, hitCapCut());
}

/** The share of a weak-point hit's gold the boss hit landing now pays. */
export function bossShotGold(): number {
  return bossGoldScale(currentShot(), blowNow() === 'heavy');
}
