/** The picture of the lesson: the painted hand clicking one creature in a gold ring, the mouse button beside it, and a mimed drop from the launcher (nothing is thrown). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { MOUSE_HINT_ART, bakeMouseHintArt } from '../controls/cursor/mouseHintArt';
import { DESK_CLICK } from './deskfirst.data';
import { clickFrame } from './deskfirstRules';

const RING = 'desk-ring';
const DROP = 'desk-drop';
const DEPTH = 80;
const DROP_ARC_PX = 50;

interface Pt {
  readonly x: number;
  readonly y: number;
}

export class DeskHand {
  readonly hand: Phaser.GameObjects.Image | null;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _drop: Phaser.GameObjects.Image;
  private readonly _mouse: Phaser.GameObjects.Image;
  private _ms = 0;

  constructor(scene: Phaser.Scene) {
    const r = DESK_CLICK.ringPx;
    bakeGraphics(scene, RING, r + 10, (g) => {
      g.lineStyle(14, COLOUR.ink, 0.85).strokeCircle(0, 0, r);
      g.lineStyle(9, COLOUR.sunnyGold, 1).strokeCircle(0, 0, r);
    });
    bakeGraphics(scene, DROP, 16, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 13);
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, 10);
      g.fillStyle(COLOUR.cloud, 0.8).fillCircle(-3, -3, 3);
    });
    bakeMouseHintArt(scene);
    const mk = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(depth).setScale(BAKED_SCALE).setVisible(false);
    this._ring = mk(RING, DEPTH - 2);
    this._drop = mk(DROP, DEPTH - 1);
    this._mouse = mk(MOUSE_HINT_ART.up, DEPTH).setScale(BAKED_SCALE * DESK_CLICK.mouse.scale);
    this.hand = scene.textures.exists(SPRITE_KEYS.hintHand)
      ? mk(SPRITE_KEYS.hintHand, DEPTH).setOrigin(HAND_TIP.x, HAND_TIP.y)
      : null;
    this.hand?.setScale(HAND_DISPLAY_HEIGHT / this.hand.height);
  }

  /** One frame over the creature at `at`; the mimed drop leaves `from`. */
  step(dtMs: number, at: Pt, from: Pt): void {
    this._ms += dtMs;
    const f = clickFrame(this._ms);
    this.hand
      ?.setVisible(true)
      .setAlpha(f.alpha)
      .setPosition(at.x, at.y + f.lift);
    const swell = (f.down ? 0.9 : 1) + DESK_CLICK.ringSwell * f.answer;
    this._ring
      .setVisible(true)
      .setAlpha(f.alpha)
      .setPosition(at.x, at.y)
      .setScale(BAKED_SCALE * swell);
    this._mouse
      .setVisible(true)
      .setAlpha(f.alpha)
      .setTexture(f.down ? MOUSE_HINT_ART.down : MOUSE_HINT_ART.up)
      .setPosition(at.x + DESK_CLICK.mouse.x, at.y + DESK_CLICK.mouse.y);
    const k = f.drop;
    this._drop.setVisible(k >= 0);
    if (k < 0) return;
    const lift = Math.sin(Math.PI * k) * DROP_ARC_PX;
    this._drop.setPosition(from.x + (at.x - from.x) * k, from.y + (at.y - from.y) * k - lift);
  }

  /** Away until the next time, which begins a fresh click. */
  hide(): void {
    this._ms = 0;
    for (const o of [this.hand, this._ring, this._drop, this._mouse]) o?.setVisible(false);
  }

  destroy(): void {
    for (const o of [this.hand, this._ring, this._drop, this._mouse]) o?.destroy();
  }
}
