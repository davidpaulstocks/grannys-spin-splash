/**
 * The wrap-up of a world, after its cage bursts: the creature leaps into the middle over turning gold rays,
 * FREE! and the gold tally counting up, then the NEXT world's picture swells in with a play arrow. It carries on
 * by itself (a press anywhere hurries it); it never quietly restarts the same world.
 */

import Phaser from 'phaser';

import { worldThumbKey } from '../../../entities/world/worldBackgrounds';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import { leaderKey } from '../carnivalLoad';
import { FREED, tallyAt } from './freedRules';

const DEPTH = 92;
const RAYS = 'freed-rays';
const ARROW = 'freed-arrow';
const THUMB_W = 240;
const THUMB_H = 135;

export class FreedBeat {
  private readonly _items: Phaser.GameObjects.GameObject[] = [];
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _creature: Phaser.GameObjects.Image | null;
  private readonly _word: Phaser.GameObjects.Text;
  private readonly _tally: Phaser.GameObjects.Text;
  private readonly _frame: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _t = 0;
  private _gold = 0;
  private _next: string | null = null;
  private _swelled = false;
  private _pressed = false;
  active = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    _placeId: string,
    private readonly _fx: () => CarnivalFx,
  ) {
    bakeGraphics(_scene, RAYS, 220, (g) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        g.fillStyle(0xffe27a, 0.5).fillTriangle(
          0,
          0,
          Math.cos(a - 0.09) * 215,
          Math.sin(a - 0.09) * 215,
          Math.cos(a + 0.09) * 215,
          Math.sin(a + 0.09) * 215,
        );
      }
    });
    bakeGraphics(_scene, ARROW, 40, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 2, 38);
      g.fillStyle(COLOUR.mintGreen, 1).fillCircle(0, 0, 34);
      g.fillStyle(COLOUR.ink, 1).fillTriangle(-9, -17, -9, 17, 19, 0);
      g.fillStyle(0xffffff, 1).fillTriangle(-11, -14, -11, 14, 15, 0);
    });
    const cx = view.centreX;
    const cy = view.centreY;
    const back = _scene.add
      .image(cx, cy, ART.dim)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(0.6)
      .setDepth(DEPTH);
    this._rays = _scene.add
      .image(cx, cy - 70, RAYS)
      .setScale(BAKED_SCALE * (view.portrait ? 1.3 : 1.6))
      .setDepth(DEPTH + 1)
      .setBlendMode(Phaser.BlendModes.ADD);
    const key = leaderKey(_placeId);
    this._creature = _scene.textures.exists(key)
      ? _scene.add
          .image(cx, cy - 20, key)
          .setOrigin(0.5, 1)
          .setDepth(DEPTH + 2)
      : null;
    this._word = _scene.add
      .text(
        cx,
        cy - (view.portrait ? 300 : 270),
        'FREE!',
        textStyle('displayXL', '#FFC93C', '#1F2138'),
      )
      .setOrigin(0.5)
      .setDepth(DEPTH + 3);
    this._tally = _scene.add
      .text(cx, cy + 40, '', textStyle('displayL', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 3);
    this._frame = _scene.add
      .image(cx, cy + 190, ART.dim)
      .setTint(COLOUR.ink)
      .setDisplaySize(THUMB_W + 12, THUMB_H + 12)
      .setDepth(DEPTH + 2);
    this._arrow = _scene.add
      .image(cx + THUMB_W / 2 + 30, cy + 190, ARROW)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 4);
    this._items.push(back, this._rays, this._word, this._tally, this._frame, this._arrow);
    if (this._creature) this._items.push(this._creature);
    this._hide();
    _scene.input.on('pointerdown', () => {
      if (this.active && this._t > 900) this._pressed = true;
    });
  }

  private _hide(): void {
    for (const i of this._items) (i as Phaser.GameObjects.Image).setVisible(false);
  }

  /** Starts the beat for a round that won `gold`, with the next world's picture key (if any). */
  show(gold: number, next: string | null): void {
    this.active = true;
    this._gold = gold;
    this._next = next;
    this._t = 0;
    this._swelled = false;
    this._pressed = false;
    for (const i of this._items) (i as Phaser.GameObjects.Image).setVisible(true);
    this._frame.setVisible(false);
    this._arrow.setVisible(false);
    const cx = view.centreX;
    const fx = this._fx();
    fx.confetti(cx, view.centreY - 80, 70);
    fx.ring(cx, view.centreY - 80, 3, COLOUR.sunnyGold);
    fx.kick(true);
    if (this._creature) {
      const h = FREED.creaturePx[view.portrait ? 'portrait' : 'landscape'];
      this._creature.setScale(0.1);
      this._scene.tweens.add({
        targets: this._creature,
        scale: h / this._creature.height,
        duration: 520,
        ease: 'Back.easeOut',
      });
      this._scene.tweens.add({
        targets: this._creature,
        y: this._creature.y - 26,
        duration: 340,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: 600,
      });
    }
    this._word.setScale(0.2);
    this._scene.tweens.add({ targets: this._word, scale: 1, duration: 420, ease: 'Back.easeOut' });
  }

  private _swell(): void {
    this._swelled = true;
    if (!this._next) return;
    const tk = worldThumbKey(this._scene, this._next);
    const cy = view.centreY + 190;
    this._arrow.setVisible(true).setScale(0.1);
    if (!tk) this._arrow.x = view.centreX;
    if (tk) this._frame.setVisible(true).setScale(0.1);
    if (tk)
      this._scene.tweens.add({
        targets: this._frame,
        scaleX: (THUMB_W + 12) / this._frame.width,
        scaleY: (THUMB_H + 12) / this._frame.height,
        duration: 380,
        ease: 'Back.easeOut',
      });
    this._scene.tweens.add({
      targets: this._arrow,
      scale: BAKED_SCALE,
      duration: 380,
      ease: 'Back.easeOut',
    });
    if (tk) {
      const img = this._scene.add
        .image(view.centreX, cy, tk)
        .setDepth(DEPTH + 3)
        .setScale(0.05);
      this._scene.tweens.add({
        targets: img,
        scale: THUMB_W / img.width,
        duration: 380,
        ease: 'Back.easeOut',
      });
      this._items.push(img);
    }
    this._scene.tweens.add({
      targets: this._arrow,
      scale: BAKED_SCALE * 1.12,
      duration: 420,
      yoyo: true,
      repeat: -1,
      delay: 400,
    });
  }

  /** Returns true on the frame the beat is over (time, or a press once the next world shows). */
  update(dtMs: number): boolean {
    if (!this.active) return false;
    this._t += dtMs;
    this._rays.setRotation(this._t / 2600);
    this._tally.setText(`+${tallyAt(this._gold, this._t).toLocaleString('en-US')}`);
    if (!this._swelled && this._t >= FREED.nextAtMs) this._swell();
    return this._t >= FREED.totalMs || (this._pressed && this._swelled);
  }

  hide(): void {
    this.active = false;
    this._scene.tweens.killTweensOf([this._creature, this._arrow, this._word]);
    this._hide();
  }

  destroy(): void {
    for (const i of this._items) i.destroy();
  }
}
