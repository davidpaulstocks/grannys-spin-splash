/**
 * The powers held, as a small row of icons under the level meter, each with its count on a pink plate
 * (a drop with 3: the splash has grown three times). At most five, one per kind of power; baked
 * pictures and a few short texts. A level-up's big icon flies down into its slot and the slot pops.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { LEVEL_BAR, type LevelGift } from './level.data';
import { heldGifts } from './levelGain';
import { countKey, giftKey } from './levelIconArt';
import { giftRowPoint, giftRowSize, type LevelBarLayout } from './levelLayout';

const KINDS = 5;
const COUNT_R = LEVEL_BAR.countR;

interface Slot {
  readonly icon: Phaser.GameObjects.Image;
  readonly plate: Phaser.GameObjects.Image;
  readonly num: Phaser.GameObjects.Text;
}

export class LevelGiftRow {
  private readonly _slots: Slot[] = [];
  private _lay: LevelBarLayout;
  private _level = -1;
  private _gifts: LevelGift[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    lay: LevelBarLayout,
  ) {
    this._lay = lay;
    const D = LEVEL_BAR.depth;
    for (let i = 0; i < KINDS; i++) {
      const icon = _scene.add.image(0, 0, '__WHITE').setScale(BAKED_SCALE).setDepth(D);
      const plate = _scene.add
        .image(0, 0, countKey(_scene, COUNT_R))
        .setScale(BAKED_SCALE)
        .setDepth(D + 1);
      const num = _scene.add
        .text(0, 0, '1', textStyle('buttonS', '#F5F2E8', '#1F2138'))
        .setFontSize(LEVEL_BAR.countPx)
        .setOrigin(0.5)
        .setDepth(D + 2);
      this._slots.push({ icon, plate, num });
    }
  }

  /** Re-lays the row under a moved meter. */
  relay(lay: LevelBarLayout): void {
    this._lay = lay;
    this._level = -1;
  }

  /** Shows the powers held at `level` (a slot's count shows from 2). */
  show(level: number): void {
    if (level === this._level) return;
    this._level = level;
    const held = heldGifts(level);
    this._gifts = held.map((h) => h.gift);
    this._slots.forEach((s, i) => {
      const h = held[i];
      const on = h !== undefined;
      s.icon.setVisible(on);
      s.plate.setVisible(on && h.count > 1);
      s.num.setVisible(on && h.count > 1);
      if (!on) return;
      const p = giftRowPoint(this._lay, i, held.length);
      const { r } = giftRowSize(this._lay);
      s.icon.setTexture(giftKey(this._scene, h.gift, r)).setPosition(p.x, p.y);
      const cx = p.x + r * 0.72;
      const cy = p.y + r * 0.62;
      s.plate.setPosition(cx, cy);
      s.num.setText(String(h.count)).setPosition(cx, cy);
    });
  }

  /** Where `gift`'s slot is (or will be) once `level`'s powers are held. */
  pointFor(gift: LevelGift, level: number): { x: number; y: number } {
    const held = heldGifts(level);
    const i = Math.max(
      0,
      held.findIndex((h) => h.gift === gift),
    );
    return giftRowPoint(this._lay, i, held.length);
  }

  /** The slot of `gift` swells and settles (its icon has just landed). */
  pop(gift: LevelGift): void {
    const i = this._gifts.indexOf(gift);
    const s = this._slots[i];
    if (!s) return;
    for (const o of [s.icon, s.plate]) {
      this._scene.tweens.add({
        targets: o,
        scale: BAKED_SCALE * 1.55,
        duration: 140,
        yoyo: true,
        ease: 'Back.easeOut',
        onComplete: () => o.setScale(BAKED_SCALE),
      });
    }
    this._scene.tweens.add({
      targets: s.num,
      scale: 1.55,
      duration: 140,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => s.num.setScale(1),
    });
  }

  /** Every picture's alpha (the meter fades the row with it). */
  setAlpha(a: number): void {
    for (const s of this._slots) {
      s.icon.setAlpha(a);
      s.plate.setAlpha(a);
      s.num.setAlpha(a);
    }
  }

  destroy(): void {
    for (const s of this._slots) {
      s.icon.destroy();
      s.plate.destroy();
      s.num.destroy();
    }
  }
}
