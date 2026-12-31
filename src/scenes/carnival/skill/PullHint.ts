/**
 * Shown once ever, the first time a player keeps tapping the boss: the painted hand presses above the
 * launcher, drags back, holds on a gold ready ring and lets go, and a drop flies to his weak point.
 * Wordless; two loops, then gone. Never blocks play.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { playBottom } from '../playArea';
import { WATER_ART } from '../water/waterTextures';
import { winHeld } from '../reward/winPlay';
import { PULL_HINT, pullHintFrame } from './pullHintRules';

const DEPTH = 82;
/** Where the finger presses: this far above the play line (clear of the launcher), a little right of the middle, px. */
const PRESS_UP_PX = 60;
const PRESS_RIGHT_PX = 70;

export class PullHint {
  private readonly _hand: Phaser.GameObjects.Image | null;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _drop: Phaser.GameObjects.Image;
  private _t = 0;
  private _done = false;
  private readonly _tick: (time: number, dt: number) => void;

  constructor(
    private readonly _scene: Phaser.Scene,
    /** Where the drop flies to (his weak point now), and the loops to play. */
    private readonly _goal: () => { x: number; y: number },
    private readonly _loops: number,
  ) {
    this._hand = _scene.textures.exists(SPRITE_KEYS.hintHand)
      ? _scene.add
          .image(0, 0, SPRITE_KEYS.hintHand)
          .setOrigin(HAND_TIP.x, HAND_TIP.y)
          .setDepth(DEPTH)
          .setVisible(false)
      : null;
    this._hand?.setScale(HAND_DISPLAY_HEIGHT / this._hand.height);
    this._ring = _scene.add
      .image(0, 0, ART.ring)
      .setDepth(DEPTH - 1)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    this._drop = _scene.add
      .image(0, 0, WATER_ART.bomb)
      .setDepth(DEPTH - 1)
      .setTint(COLOUR.waterBlue)
      .setVisible(false);
    this._tick = (_time, dt) => this._update(dt);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  private _update(dt: number): void {
    this._t += dt;
    // Nor does it press on over the win.
    if (this._t >= PULL_HINT.cycleMs * this._loops || winHeld()) return this.destroy();
    const f = pullHintFrame(this._t);
    const press = { x: view.centreX + PRESS_RIGHT_PX, y: playBottom() - PRESS_UP_PX };
    const fx = press.x;
    const fy = press.y + PULL_HINT.pullPx * f.pull;
    this._hand
      ?.setVisible(f.hand > 0)
      .setAlpha(f.hand)
      .setPosition(fx, fy)
      .setScale((HAND_DISPLAY_HEIGHT / this._hand.height) * (f.pull > 0 ? 0.94 : 1));
    const pulse = 1 + 0.15 * Math.sin(this._t / 80);
    this._ring
      .setVisible(f.ready)
      .setPosition(fx, fy)
      .setScale(0.7 * pulse);
    if (f.bolt < 0) {
      this._drop.setVisible(false);
      return;
    }
    const g = this._goal();
    const from = { x: view.centreX, y: playBottom() + PULL_HINT.pullPx };
    const k = f.bolt;
    this._drop
      .setVisible(true)
      .setPosition(
        from.x + (g.x - from.x) * k,
        from.y + (g.y - from.y) * k - 120 * Math.sin(Math.PI * k),
      )
      .setScale(BAKED_SCALE * 0.7);
  }

  destroy(): void {
    if (this._done) return;
    this._done = true;
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._hand?.destroy();
    this._ring.destroy();
    this._drop.destroy();
  }
}
