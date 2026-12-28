/**
 * A level-up in the lean HUD: the same moment, gift and wash at the same times as `playLiteral`, with no
 * picture in the middle of the field. The launcher flashes and the next throws fly gold, which is what the
 * level changed, shown where the player already looks.
 */

import type { ScenePieces } from '../sceneHosts';
import { setLevelBadgeUp } from '../level/levelBadgeGate';
import type { LevelGift } from '../level/level.data';

export interface LeanLevelUp {
  readonly gift: LevelGift;
  readonly level: number;
  /** When the badge would have landed, and when it would have reached the launcher, ms. */
  readonly landMs: number;
  readonly arriveMs: number;
  arrive(gift: LevelGift): void;
}

export function playLeanLevelUp(p: ScenePieces, m: LeanLevelUp): void {
  const time = p.scene.time;
  // Held as long as the badge would stand, so nothing that waits for it comes sooner than in the full HUD.
  setLevelBadgeUp(true);
  time.delayedCall(m.landMs, () => p.audio.accent('combo', Math.max(1, Math.min(5, m.level - 1))));
  time.delayedCall(m.arriveMs, () => {
    setLevelBadgeUp(false);
    m.arrive(m.gift);
  });
}
