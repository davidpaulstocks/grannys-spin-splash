/** Two small effects of the friends' show: the bonk star on a creature and the perk badge bursting at the strip. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import type { PerkFamily } from '../../bandpower/bandpower.data';
import { BADGE_R, badgeKey } from '../../bandpower/perkArt';
import { FRIEND } from './encoreClear.data';
import { BONK_STAR, STAR_R } from './friendArt';

/** A gold star pops up off a bonked creature at `at` and fades. */
export function bonkStar(s: Phaser.Scene, at: { x: number; y: number }): void {
  const star = s.add
    .image(at.x, at.y - 20, BONK_STAR)
    .setDepth(FRIEND.depth + 1)
    .setScale(0.2)
    .setAngle(-20);
  const sc = (BAKED_SCALE * FRIEND.starPx) / (STAR_R * 2);
  s.tweens.add({
    targets: star,
    scale: sc,
    angle: 20,
    y: at.y - 60,
    duration: 180,
    ease: 'Back.Out',
  });
  s.tweens.add({
    targets: star,
    alpha: 0,
    delay: 220,
    duration: 200,
    onComplete: () => star.destroy(),
  });
}

/** The friend's perk badge bursts up out of its face in the strip and fades. */
export function badgeBurst(
  s: Phaser.Scene,
  at: { x: number; y: number },
  family: PerkFamily,
): void {
  const badge = s.add
    .image(at.x, at.y, badgeKey(family))
    .setDepth(FRIEND.depth + 1)
    .setScale(0.1);
  const sc = (BAKED_SCALE * FRIEND.badgePx) / (BADGE_R * 2);
  s.tweens.add({ targets: badge, scale: sc, y: at.y - 50, duration: 220, ease: 'Back.Out' });
  s.tweens.add({
    targets: badge,
    alpha: 0,
    delay: 380,
    duration: 240,
    onComplete: () => badge.destroy(),
  });
}
