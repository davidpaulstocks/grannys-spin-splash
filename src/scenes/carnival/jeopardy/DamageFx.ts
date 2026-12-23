/** What losing a heart looks like: custard on the blaster, an orange glow at the edges, a small shake, a blinking rig, the bubble shield and its pop. No full-screen red, no flash or shake on slow phones. */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { JeopardyHost } from './jeopardyHost';
import { DamageFeel } from './DamageFeel';
import { HEART_ART } from './heartArt';

const DEPTH = 62;
const SPLAT_FADE_MS = 650;
const GLOW_MS = 300;
const GLOW_ALPHA = 0.55;
const BLINK_MS = 90;
const BLINK_ALPHA = 0.3;
/** The bubble's centre sits this high over the floor line, and is this wide, px. */
const BUBBLE_LIFT_PX = 110;
const BUBBLE_PX = 280;
const BUBBLE_WOBBLE = 0.04;

export class DamageFx {
  /** The hit's whole feel: shake, red edge, freeze, slam, heartbeat (`DamageFeel`). */
  readonly feel: DamageFeel;
  private readonly _splat: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _bubble: Phaser.GameObjects.Image;
  private _splatMs = 0;
  private _glowMs = 0;
  private _t = 0;
  private _shield = false;

  constructor(private readonly _h: JeopardyHost) {
    const scene = _h.scene;
    this.feel = new DamageFeel(_h);
    this._splat = scene.add.image(0, 0, HEART_ART.custard).setDepth(DEPTH).setVisible(false);
    this._glow = scene.add
      .image(view.centreX, view.centreY, HEART_ART.edge)
      .setDepth(DEPTH - 1)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setVisible(false);
    this._bubble = scene.add
      .image(0, 0, HEART_ART.bubble)
      .setDepth(DEPTH - 2)
      .setVisible(false);
  }

  /** Where Granny's hands are: the rig's floor point, or the middle of the bottom edge. */
  grannyAt(): { x: number; y: number } {
    const f = this._h.rig()?.floor();
    return { x: f?.x ?? view.centreX, y: (f?.y ?? view.bottom) - BUBBLE_LIFT_PX };
  }

  /** A pie of custard lands on the blaster: `size` is how big the splat is (the knock-out's is huge). */
  splat(size = 1.5): void {
    const at = this.grannyAt();
    this._splatMs = SPLAT_FADE_MS;
    this._splat.setPosition(at.x, at.y + BUBBLE_LIFT_PX - 40).setVisible(true);
    this._size = size;
    this._h.rig()?.kick();
    waterSound.impact('skin', 0, 1);
    waterSound.impact('metal', 0, 0.5);
  }

  private _size = 1.5;

  /** A heart was lost (`ko`: the last one): the shake, the red edge, the freeze and the rest are `DamageFeel`'s. The orange glow this used to light is retired; its picture goes with the next tidy of this file. */
  hurt(ko = false): void {
    this.feel.hurt(ko);
  }

  /** The shield took the hit: it pops with confetti. */
  popShield(): void {
    const at = this.grannyAt();
    this._h.fx.confetti(at.x, at.y, 16);
    this._h.fx.ring(at.x, at.y, 2.4, COLOUR.waterBlue);
    waterSound.impact('skin', 0, 0.6);
  }

  /** The bubble shows (or goes) around the blaster. */
  setShield(on: boolean): void {
    this._shield = on;
    this._bubble.setVisible(on);
  }

  /** Per frame, real seconds; `mercyMs` makes the blaster blink. */
  update(dt: number, mercyMs: number): void {
    this._t += dt;
    const rig = this._h.rig();
    const blink = mercyMs > 0 && Math.floor(mercyMs / BLINK_MS) % 2 === 0;
    rig?.setBlink(blink ? BLINK_ALPHA : 1);
    if (this._splatMs > 0) {
      this._splatMs = Math.max(0, this._splatMs - dt * 1000);
      const k = this._splatMs / SPLAT_FADE_MS;
      this._splat
        .setVisible(this._splatMs > 0)
        .setAlpha(Math.min(1, k * 2))
        .setScale(BAKED_SCALE * this._size * (1.4 - 0.4 * k));
    }
    if (this._glowMs > 0) {
      this._glowMs = Math.max(0, this._glowMs - dt * 1000);
      this._glow.setAlpha(GLOW_ALPHA * (this._glowMs / GLOW_MS)).setVisible(this._glowMs > 0);
    }
    if (this._shield) {
      const at = this.grannyAt();
      const wobble = 1 + BUBBLE_WOBBLE * Math.sin(this._t * 4);
      this._bubble
        .setPosition(at.x, at.y)
        .setScale(
          (BAKED_SCALE * BUBBLE_PX * wobble) / 240,
          (BAKED_SCALE * BUBBLE_PX) / (240 * wobble),
        );
    }
  }

  /** A hold on the splat so the knock-out's pie stays up while the card shows. */
  holdSplat(): void {
    this._splatMs = SPLAT_FADE_MS;
  }

  destroy(): void {
    this.feel.destroy();
    this._h.rig()?.setBlink(1);
    this._splat.destroy();
    this._glow.destroy();
    this._bubble.destroy();
  }
}
