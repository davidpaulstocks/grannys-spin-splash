/** A gold light behind every coin, bar and bag in flight (fake bloom): pooled additive sprites that follow the coins, found by their depth and key, so the coin code is untouched. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { planNow } from '../../quality/tierNow';
import { GLOW } from './glow.data';
import { bakeGlow } from './glowArt';
import { coinLightCap, coinLightScale, glowsAsCoin } from './glowRules';

export class CoinGlow {
  private readonly _pool: Phaser.GameObjects.Image[] = [];
  private readonly _cap = coinLightCap(LOW_POWER);

  constructor(private readonly _scene: Phaser.Scene) {
    const key = bakeGlow(_scene);
    for (let i = 0; i < this._cap; i++)
      this._pool.push(
        _scene.add.image(0, 0, key).setBlendMode(Phaser.BlendModes.ADD).setTint(GLOW.coin.rgb).setVisible(false),
      );
  }

  /** Once a frame, after the scene has moved its coins. */
  step(): void {
    let used = 0;
    if (!planNow().glow) {
      for (const g of this._pool) g.setVisible(false);
      return;
    }
    for (const o of this._scene.children.list) {
      if (used >= this._cap) break;
      if (!(o instanceof Phaser.GameObjects.Image) || !o.visible || o.alpha <= 0.05) continue;
      if (!glowsAsCoin(o.depth, o.texture.key)) continue;
      this._pool[used++]
        ?.setPosition(o.x, o.y)
        .setDepth(o.depth + GLOW.coinDepth)
        .setScale(coinLightScale(o.displayWidth))
        .setAlpha(GLOW.coin.alpha * o.alpha)
        .setVisible(true);
    }
    for (let i = used; i < this._pool.length; i++) this._pool[i]?.setVisible(false);
  }

  destroy(): void {
    for (const g of this._pool) g.destroy();
    this._pool.length = 0;
  }
}
