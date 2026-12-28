/** Where a boss may go in the current view, and what the scene does when its body lands in a strike (kept out of the boss file, which is near its size limit). */

import { view } from '../../../../utils/view';
import { playRecipe } from '../../ammo/ammoSound';
import { HEAT_SOUND } from '../../ammo/ammoSounds.data';
import type { Bounds } from '../../behaviours';
import { bossMinCentreY } from '../../bossBarRules';
import type { CarnivalFx } from '../../CarnivalFx';
import { playBottom } from '../../playArea';
import { hudLean } from '../../hud/hudLeanState';
import { LEAN_FIELD, leanRest } from '../../hud/leanField';
import { LOW_SHARE, type BossStage } from './bossMoveRules';

/** A resting boss's centre sits this share of the way down the stage (lower if its head would touch the bar). */
const REST_SHARE = 0.36;

/** The height a boss of `size` rests at. */
export function restY(b: Bounds, size: number): number {
  const min = bossMinCentreY(view.top, size, view.portrait);
  if (hudLean()) return leanRest(min, playBottom() - size * LOW_SHARE);
  return Math.max(b.top + (b.bottom - b.top) * REST_SHARE, min);
}

/** The stage for a boss of `size`: the field's sides, its head under the bar, the play line, and where it rests. */
export function bossStage(b: Bounds, size: number): BossStage {
  return {
    left: b.left,
    right: b.right,
    headTop: bossMinCentreY(view.top, 0, view.portrait),
    lineY: playBottom(),
    size,
    ...(hudLean() ? { roam: LEAN_FIELD.span } : {}),
    home: { x: (b.left + b.right) / 2, y: restY(b, size) },
  };
}

/** The body landed or peaked at (x, y): a ring in the boss's colour, a kick and a thump. Nothing here is about Granny. */
export function bodyBeat(fx: CarnivalFx, glow: number, x: number, y: number): void {
  fx.ring(x, Math.min(y, playBottom()), 3, glow);
  fx.kick(true);
  playRecipe(HEAT_SOUND.thump, 1, (x - view.centreX) / (view.width / 2));
}
