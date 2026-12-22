/** The hoop: a stand with a rim a ball can fall through. The ball counts the makes; the best streak in one flight is kept. */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { saveManager } from '../../../systems/SaveManager';
import { propUsed } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { Rect } from './fixtureRules';
import { fallsThrough, makePay } from './hoopRules';
import { PROP_ART } from './propArt';
import { playSwish } from './propSounds';
import type { PropHost } from './propHost.types';

const DEPTH_STAND = 21;
const DEPTH_NET = 23;

export class Hoop {
  private readonly _stand: Phaser.GameObjects.Image;
  private readonly _net: Phaser.GameObjects.Image;
  private readonly _rim: { x: number; y: number };
  private _prev: { x: number; y: number } | null = null;
  private _makes = 0;
  private _started = false;
  private _best: number;

  constructor(
    private readonly _h: PropHost,
    spot: Rect,
  ) {
    const mk = (key: string, depth: number) =>
      _h.scene.add
        .image(spot.x, spot.y, key)
        .setScale(BAKED_SCALE)
        .setDepth(depth)
        .setVisible(false);
    this._stand = mk(PROP_ART.hoopStand, DEPTH_STAND);
    this._net = mk(PROP_ART.hoopNet, DEPTH_NET);
    // On the right wall the picture is turned to face the other way.
    const right = spot.x > _h.bounds.left + (_h.bounds.right - _h.bounds.left) / 2;
    this._stand.setFlipX(right);
    this._net.setFlipX(right);
    this._rim = { x: spot.x, y: spot.y };
    this._best = saveManager.load().propBests?.hoop ?? 0;
  }

  show(): void {
    this._stand.setVisible(true);
    this._net.setVisible(true);
  }

  /** Puts it away while a boss has the stage. */
  hide(): void {
    this._stand.setVisible(false);
    this._net.setVisible(false);
  }

  /** The ball this frame: (x, y), and whether it is in the air. A fall through the rim is a make. */
  update(ball: { x: number; y: number; up: boolean }): void {
    if (!this._stand.visible) return;
    if (!ball.up) {
      this._makes = 0;
      this._prev = null;
      return;
    }
    const p = this._prev;
    this._prev = { x: ball.x, y: ball.y };
    if (p && fallsThrough(this._rim, p.x, p.y, ball.x, ball.y)) this._make();
  }

  private _make(): void {
    this._makes++;
    if (!this._started) {
      this._started = true;
      propUsed('hoop');
    }
    const { x, y } = this._rim;
    playSwish();
    audioOrchestra.accent('combo', Math.min(5, this._makes));
    this._h.fx.ring(x, y + 20, 1.6, COLOUR.sunnyGold);
    this._h.fx.confetti(x, y + 10, 14);
    this._h.fx.float(
      x,
      y - 70,
      this._makes > 1 ? `SWISH x${this._makes}!` : 'SWISH!',
      '#FFC93C',
      true,
    );
    this._h.pay(makePay(this._makes), x, y);
    if (this._makes > this._best) {
      this._best = this._makes;
      const save = saveManager.load();
      saveManager.save({ ...save, propBests: { ...save.propBests, hoop: this._best } });
    }
  }

  /** The rim and the streak, for tests and the debug hook. */
  info(): { x: number; y: number; makes: number; best: number } {
    return { x: this._rim.x, y: this._rim.y, makes: this._makes, best: this._best };
  }

  destroy(): void {
    this._stand.destroy();
    this._net.destroy();
  }
}
