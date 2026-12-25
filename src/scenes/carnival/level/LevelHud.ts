/**
 * The level bar, top centre (docs/UPLIFT_2026-12-25.md, package 2): a pink badge with the level's
 * number, a gold fill of the pops toward the next level, and at its right end a picture of what the
 * next level gives. Full and glowing while a level-up waits for an open stage. All baked pictures.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { LEVEL_BAR, LEVEL_UP, WAITING_TINT } from './level.data';
import { backKey, badgeKey, fillKey, giftKey, glowKey } from './levelArt';
import { levelBarLayout, type LevelBarLayout } from './levelLayout';
import { giftOf } from './levelRules';

const D = LEVEL_BAR.depth;
/** How quickly the shown fill catches up with the real one, a share a second. */
const EASE_PER_S = 2.4;

export class LevelHud {
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _back: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _badge: Phaser.GameObjects.Image;
  private readonly _num: Phaser.GameObjects.Text;
  private readonly _gift: Phaser.GameObjects.Image;
  private readonly _all: (Phaser.GameObjects.Image | Phaser.GameObjects.Text)[];
  private _lay: LevelBarLayout;
  private _slots = -1;
  private _level = 0;
  private _shown = 0;
  private _alpha = 1;
  private _t = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    slots: number,
  ) {
    const s = _scene;
    this._lay = levelBarLayout(view, slots);
    this._glow = s.add.image(0, 0, '__WHITE').setScale(BAKED_SCALE).setDepth(D).setAlpha(0);
    this._back = s.add
      .image(0, 0, '__WHITE')
      .setScale(BAKED_SCALE)
      .setDepth(D + 1);
    this._fill = s.add
      .image(0, 0, '__WHITE')
      .setScale(BAKED_SCALE)
      .setOrigin(0, 0.5)
      .setDepth(D + 2);
    this._badge = s.add
      .image(0, 0, '__WHITE')
      .setScale(BAKED_SCALE)
      .setDepth(D + 3);
    this._num = s.add
      .text(0, 0, '1', textStyle(view.portrait ? 'buttonM' : 'buttonS', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(D + 4);
    this._gift = s.add
      .image(0, 0, '__WHITE')
      .setScale(BAKED_SCALE)
      .setDepth(D + 3);
    this._all = [this._glow, this._back, this._fill, this._badge, this._num, this._gift];
    this._layout(slots);
  }

  /** Where it is (for the sparks and the gift's flight). */
  get layout(): LevelBarLayout {
    return this._lay;
  }

  /** Re-lays the bar when the heart slots change. */
  private _layout(slots: number): void {
    if (slots === this._slots) return;
    this._slots = slots;
    const L = levelBarLayout(view, slots);
    this._lay = L;
    const s = this._scene;
    const h = L.rect.h - 12;
    this._back
      .setTexture(backKey(s, L.rect.w - L.badgeR, h))
      .setPosition(L.rect.x + L.badgeR + (L.rect.w - L.badgeR) / 2, L.y);
    this._glow.setTexture(glowKey(s, L.rect.w, L.rect.h)).setPosition(L.rect.x + L.rect.w / 2, L.y);
    this._fill.setTexture(fillKey(s, L.fillW, h - 8)).setPosition(L.fillLeft, L.y);
    this._badge.setTexture(badgeKey(s, L.badgeR)).setPosition(L.badgeX, L.y);
    this._num.setPosition(L.badgeX, L.y);
    this._gift.setPosition(L.iconX, L.y);
    this._level = 0;
  }

  /** One frame: level `level`, `share` of the bar full, `owed` a level-up waits, `hidden` while the stage is taken. */
  update(
    dtS: number,
    level: number,
    share: number,
    owed: boolean,
    hidden: boolean,
    slots: number,
    waiting = false,
  ): void {
    this._layout(slots);
    this._t += dtS;
    if (level !== this._level) {
      this._level = level;
      this._num.setText(String(level));
      this._gift.setTexture(giftKey(this._scene, giftOf(level + 1), LEVEL_BAR.iconR));
      this._shown = Math.min(this._shown, share);
    }
    const want = owed ? 1 : share;
    this._shown +=
      Math.sign(want - this._shown) * Math.min(Math.abs(want - this._shown), EASE_PER_S * dtS);
    const frameW = this._fill.frame.realWidth;
    const frameH = this._fill.frame.realHeight;
    this._fill.setCrop(0, 0, Math.max(1, frameW * this._shown), frameH);
    this._fill.setVisible(this._shown > 0.005);
    if (waiting) this._fill.setTint(WAITING_TINT);
    else this._fill.clearTint();
    const target = hidden ? 0 : 1;
    this._alpha +=
      Math.sign(target - this._alpha) * Math.min(Math.abs(target - this._alpha), dtS * 4);
    for (const o of this._all) o.setAlpha(this._alpha);
    if (owed) this._glow.setAlpha(this._alpha * (0.55 + 0.45 * Math.sin(this._t * 8)));
    else this._glow.setAlpha(0);
  }

  /** The level-up's swell: the badge and the number pop, the fill empties from full. */
  pop(): void {
    const s = this._scene;
    for (const o of [this._badge, this._num]) {
      const base = o === this._num ? 1 : BAKED_SCALE;
      s.tweens.add({
        targets: o,
        scale: base * LEVEL_UP.pop,
        duration: 160,
        yoyo: true,
        ease: 'Back.easeOut',
        onComplete: () => o.setScale(base),
      });
    }
    this._shown = 0;
  }

  /** The gift icon's picture key and place (the level-up throws a copy of it to Granny). */
  giftPicture(): { key: string; x: number; y: number } {
    return { key: this._gift.texture.key, x: this._lay.iconX, y: this._lay.y };
  }

  destroy(): void {
    for (const o of this._all) o.destroy();
  }
}
