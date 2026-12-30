/** A soft warm glow behind each gang member in play (baked once, pooled): the 3D stage lays it behind the body like a singer's halo, so a bush or a trunk in front still covers both. */

import { isFun, spectacleNow } from '../spectacle/spectacleRules';
import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { LOW_POWER } from '../../../config';
import { FAR_VISIBLE, farVisibleOn } from '../farvisible/farVisible.data';
import type { CarnivalTarget } from '../CarnivalTarget';
import { lightLeft } from '../hitfeel/strikeRules';
import { GLOW_BELOW, GLOW_KEY, GLOW_MAX, GLOW_MAX_LOW, RIM } from './cast2.data';
import { markIdOf } from './markAlias';

/** The glow, soft to its edge: stacked discs, each a little smaller, add up to a falloff. */
export function bakeGlow(scene: Phaser.Scene): void {
  bakeGraphics(scene, GLOW_KEY, RIM.bakeR, (g) => {
    for (let i = 0; i < RIM.bakeSteps; i++) {
      const k = 1 - i / RIM.bakeSteps;
      g.fillStyle(0xffffff, 0.16).fillCircle(0, 0, RIM.bakeR * k);
    }
  });
}

/** How much of its glow a member keeps: all of it in play, and once finished what the blow has left (it goes out with it, never in the frame of the hit, which would darken the lawn just as it flashes). */
const glowOf = (t: CarnivalTarget, now: number): number =>
  t.solid ? 1 : t.state === 'live' ? 0 : lightLeft(t.struck, now);

export class CastGlow {
  private readonly _pool: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene) {
    bakeGlow(scene);
    this._pool = Array.from({ length: LOW_POWER ? GLOW_MAX_LOW : GLOW_MAX }, () =>
      scene.add.image(0, 0, GLOW_KEY).setTint(RIM.glowColour).setVisible(false),
    );
  }

  /** Dresses the members of `list` that stand in play now (nearest the player first when the pool is short); the rest of the pool is hidden. */
  update(list: readonly CarnivalTarget[]): void {
    const now = performance.now();
    let n = 0;
    for (const t of list) {
      if (!t.alive || !(markIdOf(t.def.id) || (spectacleNow() && isFun(t.def.id)))) continue;
      const lit = glowOf(t, now);
      if (lit <= 0) continue;
      const g = this._pool[n];
      if (!g) break;
      n++;
      const im = t.image;
      const px = Math.max(im.displayWidth, im.displayHeight) * RIM.glowScale;
      // A pale fun body on a pale halo was lost in the light: it gets a deep shade behind it instead.
      const dark = farVisibleOn() && isFun(t.def.id);
      g.setTint(dark ? FAR_VISIBLE.darkHalo.colour : RIM.glowColour)
        .setVisible(true)
        .setPosition(t.x, t.y)
        .setScale((BAKED_SCALE * px) / (RIM.bakeR * 2))
        .setDepth(im.depth - GLOW_BELOW)
        .setAlpha(
          lit * Math.min(1, im.alpha) * (dark ? FAR_VISIBLE.darkHalo.alpha : RIM.glowAlpha),
        );
    }
    for (let i = n; i < this._pool.length; i++) {
      const g = this._pool[i];
      if (g?.visible) g.setVisible(false);
    }
  }

  destroy(): void {
    for (const g of this._pool) g.destroy();
  }
}
