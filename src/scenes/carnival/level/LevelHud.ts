/**
 * The level meter, top centre (docs/UPLIFT_2026-12-25.md, package 2; redesigned 2026-12-25 on the
 * owner's word: "better as steps... less words"): a gold-ringed pink badge with the level's numeral,
 * five chunky steps lit gold one by one by the player's pops (the step being filled breathes; each one
 * lit pops with a spark and a tap that climbs), the next power's icon at the end, and under it the row
 * of powers held. Full, Mint Green and glowing while a level-up waits for an open stage. All baked.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { LEVEL_BAR, LEVEL_UP, type LevelGift } from './level.data';
import { backKey, badgeKey, glowKey, segEmptyKey, segFillKey, sparkKey } from './levelArt';
import { segmentFill } from './levelGain';
import { LevelGiftRow } from './LevelGiftRow';
import { giftKey } from './levelIconArt';
import { levelBarLayout, segmentHeight, segmentSpans, type LevelBarLayout } from './levelLayout';
import { giftOf } from './levelRules';
import { hudLean } from '../hud/hudLeanState';

const D = LEVEL_BAR.depth;
/** How quickly the shown fill catches up with the real one, a share a second. */
const EASE_PER_S = 2.4;
/** While the steps empty after a level-up, ms: the meter holds still. */
const RESET_MS = 420;

type Img = Phaser.GameObjects.Image;

export class LevelHud {
  private readonly _glow: Img;
  private readonly _back: Img;
  private readonly _cursor: Img;
  private readonly _empty: Img[] = [];
  private readonly _fill: Img[] = [];
  private readonly _badge: Img;
  private readonly _num: Phaser.GameObjects.Text;
  private readonly _gift: Img;
  private readonly _row: LevelGiftRow;
  private readonly _all: (Img | Phaser.GameObjects.Text)[];
  private _lay: LevelBarLayout;
  private _slots = -1;
  private _level = 0;
  private _shown = 0;
  private _lit = 0;
  private _alpha = hudLean() ? 0 : 1;
  private _t = 0;
  private _resetMs = 0;
  /** The numeral's resting scale (a long number is shrunk to fit the badge). */
  private _numBase = 1;
  /** A step was lit (its index, 0 to 4): the scene plays a tap. */
  onStep: ((i: number) => void) | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    slots: number,
    _level: number,
  ) {
    const s = _scene;
    const img = (d: number): Img => s.add.image(0, 0, '__WHITE').setScale(BAKED_SCALE).setDepth(d);
    this._lay = levelBarLayout(view, slots);
    this._glow = img(D).setAlpha(0);
    this._back = img(D + 1);
    for (let i = 0; i < LEVEL_BAR.segments; i++) {
      this._empty.push(img(D + 2));
      this._fill.push(img(D + 3));
    }
    this._cursor = img(D + 3);
    this._badge = img(D + 4);
    this._num = s.add
      .text(0, 0, '1', textStyle('buttonL', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5, 0.52)
      .setDepth(D + 5);
    this._gift = img(D + 4);
    this._row = new LevelGiftRow(s, this._lay, () => ({
      baked: this._badge,
      num: this._num,
      numBase: this._numBase,
    }));
    this._all = [this._glow, this._back, ...this._empty, this._badge, this._num];
    this._all.push(this._gift);
    this._layout(slots);
  }

  /** Where it is (for the level-up's flights). */
  get layout(): LevelBarLayout {
    return this._lay;
  }

  /** Re-lays the meter when the heart slots change. */
  private _layout(slots: number): void {
    if (slots === this._slots) return;
    this._slots = slots;
    const L = levelBarLayout(view, slots);
    this._lay = L;
    const s = this._scene;
    const backW = L.rect.w - L.badgeR;
    const backH = L.rect.h - 16;
    this._back
      .setTexture(backKey(s, backW, backH))
      .setPosition(L.rect.x + L.badgeR + backW / 2, L.y);
    this._glow.setTexture(glowKey(s, L.rect.w, L.rect.h)).setPosition(L.rect.x + L.rect.w / 2, L.y);
    const h = segmentHeight(L);
    segmentSpans(L).forEach((sp, i) => {
      this._empty[i]?.setTexture(segEmptyKey(s, sp.w, h)).setPosition(sp.x, L.y);
      this._fill[i]
        ?.setTexture(segFillKey(s, sp.w, h))
        .setOrigin(0, 0.5)
        .setPosition(sp.x - sp.w / 2, L.y);
    });
    const first = segmentSpans(L)[0];
    if (first) this._cursor.setTexture(segFillKey(s, first.w, h)).setAlpha(0);
    this._badge.setTexture(badgeKey(s, L.badgeR)).setPosition(L.badgeX, L.y);
    this._num.setPosition(L.badgeX, L.y);
    this._gift.setPosition(L.iconX, L.y).setVisible(L.showIcon);
    this._row.relay(L);
    this._level = 0;
  }

  /** One frame: level `level`, `share` of the way to the next, `owed` a level-up waits, `hidden` while the stage is taken. */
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
      this._setNumeral(level);
      this._gift.setTexture(giftKey(this._scene, giftOf(level + 1), LEVEL_BAR.iconR));
      this._shown = Math.min(this._shown, share);
    }
    this._resetMs = Math.max(0, this._resetMs - dtS * 1000);
    if (this._resetMs <= 0) this._steps(dtS, owed ? 1 : share, waiting);
    const target = hidden ? 0 : 1;
    this._alpha +=
      Math.sign(target - this._alpha) * Math.min(Math.abs(target - this._alpha), dtS * 4);
    for (const o of this._all) o.setAlpha(this._alpha);
    if (owed) this._glow.setAlpha(this._alpha * (0.55 + 0.45 * Math.sin(this._t * 8)));
    else this._glow.setAlpha(0);
  }

  /** The steps: lit ones full, the one being filled cropped to its share, a breathing glow on it. */
  private _steps(dtS: number, want: number, waiting: boolean): void {
    this._shown +=
      Math.sign(want - this._shown) * Math.min(Math.abs(want - this._shown), EASE_PER_S * dtS);
    const n = LEVEL_BAR.segments;
    const { lit, part } = segmentFill(this._shown, n);
    const spans = segmentSpans(this._lay);
    const segH = segmentHeight(this._lay);
    for (let i = 0; i < n; i++) {
      const f = this._fill[i];
      if (!f) continue;
      const share = i < lit ? 1 : i === lit ? part : 0;
      const fw = f.frame.realWidth;
      f.setCrop(0, 0, Math.max(1, fw * share), f.frame.realHeight);
      f.setVisible(share > 0.01).setAlpha(this._alpha);
      const sp = spans[i];
      const key = sp && segFillKey(this._scene, sp.w, segH, waiting);
      if (key && f.texture.key !== key) f.setTexture(key);
    }
    if (lit > this._lit) for (let i = this._lit; i < lit; i++) this._stepLit(i);
    this._lit = lit;
    const cur = spans[lit];
    this._cursor.setVisible(cur !== undefined && !waiting);
    if (cur) {
      this._cursor
        .setPosition(cur.x, this._lay.y)
        .setAlpha(this._alpha * (0.14 + 0.16 * (0.5 + 0.5 * Math.sin(this._t * 6))));
    }
  }

  /** Step `i` has just lit: it pops, and throws a spark (none in light mode). */
  private _stepLit(i: number): void {
    const f = this._fill[i];
    const sp = segmentSpans(this._lay)[i];
    if (!f || !sp) return;
    const s = this._scene;
    s.tweens.add({
      targets: f,
      scaleY: BAKED_SCALE * 1.45,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => f.setScale(BAKED_SCALE),
    });
    if (this._alpha <= 0.5) return;
    this.onStep?.(i);
    if (lightFx()) return;
    const key = sparkKey(s);
    for (const dir of [-1, 1]) {
      const img = s.add
        .image(sp.x, this._lay.y, key)
        .setScale(BAKED_SCALE * 0.8)
        .setDepth(D + 6);
      s.tweens.add({
        targets: img,
        x: sp.x + dir * 14,
        y: this._lay.y + 20,
        alpha: 0,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => img.destroy(),
      });
    }
  }

  private _setNumeral(level: number): void {
    this._num.setText(String(level)).setScale(1);
    const room = (this._lay.badgeR - 5) * 2;
    if (this._num.width > room) this._num.setScale(room / this._num.width);
    this._numBase = this._num.scale;
  }

  /** The level-up on the meter: every step flashes white and bursts, the numeral swells to the new level, the steps come back empty. */
  celebrate(level: number): void {
    const s = this._scene;
    this._resetMs = RESET_MS;
    this._level = level;
    this._setNumeral(level);
    this._gift.setTexture(giftKey(s, giftOf(level + 1), LEVEL_BAR.iconR));
    const base = this._num.scale;
    s.tweens.add({
      targets: this._num,
      scale: base * LEVEL_UP.pop,
      duration: 170,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => this._num.setScale(base),
    });
    s.tweens.add({
      targets: this._badge,
      scale: BAKED_SCALE * 1.3,
      duration: 170,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => this._badge.setScale(BAKED_SCALE),
    });
    this._cursor.setVisible(false);
    this._fill.forEach((f, i) => {
      f.setCrop().setVisible(true).setTintFill(0xffffff);
      s.tweens.add({
        targets: f,
        scaleY: BAKED_SCALE * 1.7,
        alpha: 0,
        delay: i * 35,
        duration: 260,
        ease: 'Quad.easeOut',
        onComplete: () => {
          f.clearTint().setScale(BAKED_SCALE).setVisible(false);
        },
      });
    });
    this._shown = 0;
    this._lit = 0;
  }

  /** The next power's icon at the meter's end (the level-up throws it up the screen). */
  giftPoint(): { x: number; y: number } {
    const L = this._lay;
    return { x: L.showIcon ? L.iconX : L.badgeX, y: L.y };
  }

  /** Where a level-up's icon lands: the level badge. */
  rowPoint(gift: LevelGift, level: number): { x: number; y: number } {
    return this._row.pointFor(gift, level);
  }

  /** The level-up's icon has landed in the level badge, which pops. */
  landGift(gift: LevelGift, _level: number): void {
    this._row.pop(gift);
  }

  destroy(): void {
    for (const o of this._all) o.destroy();
    for (const f of this._fill) f.destroy();
    this._cursor.destroy();
  }
}
