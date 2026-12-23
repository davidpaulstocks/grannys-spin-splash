/**
 * A number on screen that changes often (the Carnival's gold counter, its chain), drawn as a row of
 * baked glyph pictures instead of a Phaser Text.
 *
 * A Text is a canvas drawn again and sent to the graphics chip on every change; with letter spacing
 * Phaser also measures and draws it one character at a time. The gold counter changed up to 22
 * times a second while coins arrived, and those redraws were the largest single cost of a busy
 * Carnival frame (2026-12-23, `docs/CARNIVAL_PERF_2026-12-23.md`). Here each character is drawn
 * once, with exactly the Text's style, into its own texture (kept for the whole session, as the
 * textures outlive a world), and a change only swaps pictures. The layout is the Text's own
 * (`glyphRowRules.ts`), so the row looks the same as the Text it replaces.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../utils/bake';
import { textStyle, type TYPE_SCALE } from '../utils/typography';
import { layGlyphs, type GlyphAlign } from './glyphRowRules';

type Tier = keyof typeof TYPE_SCALE;

/** Each glyph texture's advance (its measured width plus the letter spacing), logical px. */
const ADVANCES = new Map<string, number>();

function glyphKey(tier: Tier, fill: string, stroke: string, ch: string): string {
  return `glyph:${tier}:${fill}:${stroke}:${ch.charCodeAt(0)}`;
}

/** The texture of one character in this style (baked now if it is not there yet). */
export function bakeGlyph(
  scene: Phaser.Scene,
  tier: Tier,
  fill: string,
  stroke: string,
  ch: string,
): string {
  const key = glyphKey(tier, fill, stroke, ch);
  if (scene.textures.exists(key) && ADVANCES.has(key)) return key;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.make.text({ x: 0, y: 0, text: ch, style: textStyle(tier, fill, stroke) }, false);
  const tex = scene.textures.createCanvas(key, t.canvas.width, t.canvas.height);
  if (tex) {
    tex.context.drawImage(t.canvas, 0, 0);
    tex.refresh();
  }
  ADVANCES.set(key, t.context.measureText(ch).width + t.letterSpacing);
  t.destroy();
  return key;
}

/** A baked glyph's advance (its measured width plus the letter spacing), logical px; 0 before it is baked. */
export function glyphAdvance(key: string): number {
  return ADVANCES.get(key) ?? 0;
}

/** Bakes every character of `chars` in this style ahead of its first use (the warm-up calls it). */
export function bakeGlyphs(
  scene: Phaser.Scene,
  tier: Tier,
  fill: string,
  stroke: string,
  chars: string,
): void {
  for (const ch of chars) bakeGlyph(scene, tier, fill, stroke, ch);
}

export class GlyphRow {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _imgs: Phaser.GameObjects.Image[] = [];
  private readonly _stroke: number;
  private _text: string | null = null;
  private _width = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly _tier: Tier,
    private readonly _fill: string,
    private readonly _strokeHex: string,
    private readonly _align: GlyphAlign,
  ) {
    this._box = _scene.add.container(x, y);
    this._stroke = textStyle(_tier, _fill, _strokeHex).strokeThickness ?? 0;
  }

  /** The characters shown (nothing is redrawn: pictures are swapped, and only when it changed). */
  setText(text: string): this {
    if (text === this._text) return this;
    this._text = text;
    const keys: string[] = [];
    const advances: number[] = [];
    for (const ch of text) {
      const key = bakeGlyph(this._scene, this._tier, this._fill, this._strokeHex, ch);
      keys.push(key);
      advances.push(ADVANCES.get(key) ?? 0);
    }
    const lay = layGlyphs(advances, this._stroke, this._align);
    while (this._imgs.length < keys.length) {
      const img = this._scene.make
        .image({ x: 0, y: 0, key: keys[0] }, false)
        .setOrigin(0, 0.5)
        .setScale(BAKED_SCALE);
      this._box.add(img);
      this._imgs.push(img);
    }
    this._imgs.forEach((img, i) => {
      const key = keys[i];
      if (key === undefined) {
        img.setVisible(false);
        return;
      }
      if (img.texture.key !== key) img.setTexture(key);
      img.setPosition(lay.xs[i] ?? 0, 0).setVisible(true);
    });
    this._width = lay.width;
    return this;
  }

  get text(): string {
    return this._text ?? '';
  }

  /** The row's width as the Text would have measured it, logical px, before any scale. */
  get width(): number {
    return this._width;
  }

  get scaleX(): number {
    return this._box.scaleX;
  }

  get visible(): boolean {
    return this._box.visible;
  }

  setScale(s: number): this {
    this._box.setScale(s);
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

  setPosition(x: number, y: number): this {
    this._box.setPosition(x, y);
    return this;
  }

  destroy(): void {
    this._box.destroy();
  }
}
