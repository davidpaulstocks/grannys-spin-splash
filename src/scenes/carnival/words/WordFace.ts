/**
 * One floating word drawn as a row of baked glyph pictures (`ui/GlyphRow.ts`'s glyphs, in the words'
 * own style), not a Phaser Text. A Text is a canvas drawn again and sent to the graphics chip every
 * time its words change, and a hit put up two or three new words ("+24", "Splat!", "x3"): those
 * redraws were about half of what a hit cost on a phone slowed four times (1.5 to 3 ms a word,
 * `docs/CARNIVAL_STUTTER_2026-12-23.md`). Each character here is drawn once a session in each colour
 * (the warm-up draws the common ones), and a new word only swaps pictures. Every word style has letter
 * spacing, so Phaser drew the Text one character at a time and this row lays out exactly the same.
 */

import type Phaser from 'phaser';

import { bakeGlyph, glyphAdvance } from '../../../ui/GlyphRow';
import { layGlyphs } from '../../../ui/glyphRowRules';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';

/** The type tier and the outline every floating word is drawn in. */
export const WORD_TIER = 'displayM';
export const WORD_STROKE = '#1F2138';
const STROKE_PX = textStyle(WORD_TIER, '#FFC93C', WORD_STROKE).strokeThickness ?? 0;

/** The glyph keys and the laid-out size of `str` in `colour` (bakes any character not seen yet). */
export function layWord(
  scene: Phaser.Scene,
  str: string,
  colour: string,
): { keys: string[]; xs: number[]; w: number; h: number } {
  const keys: string[] = [];
  const adv: number[] = [];
  let h = 0;
  for (const ch of str) {
    const key = bakeGlyph(scene, WORD_TIER, colour, WORD_STROKE, ch);
    keys.push(key);
    adv.push(glyphAdvance(key));
    h = Math.max(h, scene.textures.getFrame(key)?.realHeight ?? 0);
  }
  const lay = layGlyphs(adv, STROKE_PX, 'centre');
  return { keys, xs: lay.xs, w: lay.width, h: h * BAKED_SCALE };
}

export class WordFace {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _imgs: Phaser.GameObjects.Image[] = [];
  private _text = '';
  private _colour = '';
  private _w = 0;
  private _h = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0);
  }

  /** Shows `str` in `colour`; nothing is drawn, pictures are swapped (and only when it changed). */
  setWord(str: string, colour: string): this {
    if (str === this._text && colour === this._colour) return this;
    this._text = str;
    this._colour = colour;
    const lay = layWord(this._scene, str, colour);
    while (this._imgs.length < lay.keys.length) {
      const img = this._scene.make
        .image({ x: 0, y: 0, key: lay.keys[0] }, false)
        .setOrigin(0, 0.5)
        .setScale(BAKED_SCALE);
      this._box.add(img);
      this._imgs.push(img);
    }
    this._imgs.forEach((img, i) => {
      const key = lay.keys[i];
      if (key === undefined) {
        if (img.visible) img.setVisible(false);
        return;
      }
      if (img.texture.key !== key) img.setTexture(key);
      img.setPosition(lay.xs[i] ?? 0, 0).setVisible(true);
    });
    this._w = lay.w;
    this._h = lay.h;
    return this;
  }

  get text(): string {
    return this._text;
  }

  get colour(): string {
    return this._colour;
  }

  get x(): number {
    return this._box.x;
  }

  get y(): number {
    return this._box.y;
  }

  set y(v: number) {
    this._box.y = v;
  }

  /** Width and height as the Text would have measured them, before any scale. */
  get width(): number {
    return this._w;
  }

  get height(): number {
    return this._h;
  }

  get displayWidth(): number {
    return this._w * this._box.scaleX;
  }

  get displayHeight(): number {
    return this._h * this._box.scaleY;
  }

  setScale(s: number): this {
    this._box.setScale(s);
    return this;
  }

  setRotation(r: number): this {
    this._box.setRotation(r);
    return this;
  }

  setAlpha(a: number): this {
    this._box.setAlpha(a);
    return this;
  }

  setPosition(x: number, y: number): this {
    this._box.setPosition(x, y);
    return this;
  }

  setVisible(on: boolean): this {
    if (this._box.visible !== on) this._box.setVisible(on);
    return this;
  }

  setDepth(d: number): this {
    this._box.setDepth(d);
    return this;
  }

  destroy(): void {
    this._box.destroy();
  }
}
