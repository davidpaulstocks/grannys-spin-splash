/**
 * A number of money that "rolls like a counter": a row of baked glyph pictures (`ui/GlyphRow.ts`'s
 * glyphs, never a Phaser Text), where every character that changes hops up a few px and settles.
 * Laid out from its left edge inside a container, so it can be turned and scaled as one.
 */

import type Phaser from 'phaser';

import { bakeGlyph, glyphAdvance } from '../../../ui/GlyphRow';
import { layGlyphs } from '../../../ui/glyphRowRules';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle, type TYPE_SCALE } from '../../../utils/typography';
import { changedChars, hopAt } from './purseRules';

type Tier = keyof typeof TYPE_SCALE;

export class RollingNumber {
  readonly box: Phaser.GameObjects.Container;
  private readonly _imgs: Phaser.GameObjects.Image[] = [];
  private _hopMs: number[] = [];
  private _text = '';
  private _width = 0;
  private readonly _stroke: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _tier: Tier,
    private _fill: string,
    private readonly _strokeHex: string,
  ) {
    this.box = _scene.add.container(0, 0);
    this._stroke = textStyle(_tier, _fill, _strokeHex).strokeThickness ?? 0;
  }

  /** Its width before any scale, logical px. */
  get width(): number {
    return this._width;
  }

  get text(): string {
    return this._text;
  }

  /** Shows `text`; characters that changed (read from the right) hop. A new fill redraws all. */
  set(text: string, fill = this._fill): void {
    if (text === this._text && fill === this._fill) return;
    const changed = changedChars(fill === this._fill ? this._text : '', text);
    const hop = this._text !== '';
    this._fill = fill;
    this._text = text;
    const keys = [...text].map((ch) =>
      bakeGlyph(this._scene, this._tier, this._fill, this._strokeHex, ch),
    );
    const lay = layGlyphs(keys.map(glyphAdvance), this._stroke, 'left');
    while (this._imgs.length < keys.length) {
      const img = this._scene.make
        .image({ x: 0, y: 0, key: keys[0] ?? '__DEFAULT' }, false)
        .setOrigin(0, 0.5)
        .setScale(BAKED_SCALE);
      this.box.add(img);
      this._imgs.push(img);
    }
    this._hopMs = keys.map((_, i) => (hop && changed[i] ? 0 : Infinity));
    this._imgs.forEach((img, i) => {
      const key = keys[i];
      if (key === undefined) return void img.setVisible(false);
      if (img.texture.key !== key) img.setTexture(key);
      img.setPosition(lay.xs[i] ?? 0, 0).setVisible(true);
    });
    this._width = lay.width;
  }

  /** One frame: the hops settle. */
  update(dtMs: number): void {
    this._hopMs.forEach((ms, i) => {
      if (!Number.isFinite(ms)) return;
      const t = ms + dtMs;
      this._hopMs[i] = t;
      this._imgs[i]?.setY(hopAt(t));
    });
  }

  destroy(): void {
    this.box.destroy();
  }
}
