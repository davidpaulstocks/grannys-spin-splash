/**
 * A big number with a small unit beside it ("7" and a quiet "/12", a small "x" before "13"), in tabular digits:
 * every digit takes the same cell, and a digit that changes rolls in from just below. Each character is drawn once
 * a session in white and tinted; a change only swaps pictures.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../config';
import { BAKED_SCALE, textureIsLive } from '../../utils/bake';
import { FONT_FAMILY } from '../../utils/typography';
import { NUMBER } from './glass.data';
import {
  baselineDrop,
  isDigit,
  layBig,
  rollPose,
  rollStep,
  type BigAlign,
  type BigGlyph,
} from './glassRules';

/** Each baked character's own width, logical px. */
const WIDTHS = new Map<string, number>();
const PAD = NUMBER.shadowPx * 2 + 2;

/** One character at `px`, white with a soft Ink shadow, baked once a session. */
function bakeChar(scene: Phaser.Scene, px: number, ch: string): string {
  const key = `bignum:${px}:${ch.charCodeAt(0)}`;
  if (WIDTHS.has(key) && textureIsLive(scene, key)) return key;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.make.text(
    {
      x: 0,
      y: 0,
      text: ch,
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: `${px}px`,
        fontStyle: '700',
        color: '#ffffff',
        padding: { x: PAD, y: PAD },
        shadow: {
          offsetX: 0,
          offsetY: 2,
          color: 'rgba(20,21,40,0.7)',
          blur: NUMBER.shadowPx,
          fill: true,
        },
        resolution: RENDER_SCALE,
      },
    },
    false,
  );
  const tex = scene.textures.createCanvas(key, t.canvas.width, t.canvas.height);
  tex?.context.drawImage(t.canvas, 0, 0);
  tex?.refresh();
  WIDTHS.set(key, t.context.measureText(ch).width);
  t.destroy();
  return key;
}

export interface BigNumberStyle {
  readonly px: number;
  readonly align?: BigAlign;
  readonly tint?: number;
  /** Digits that change roll in (needs `update` each frame). */
  readonly roll?: boolean | undefined;
}

export class BigNumber {
  readonly root: Phaser.GameObjects.Container;
  private readonly _imgs: Phaser.GameObjects.Image[] = [];
  private readonly _px: number;
  private readonly _small: number;
  private readonly _digitW: number;
  private _shown = '';
  private _chars: BigGlyph[] = [];
  /** By place from the right: how far each character still has to roll. */
  private readonly _rolls: number[] = [];
  private _rolling = false;
  private _width = 0;
  private _tint: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _style: BigNumberStyle,
  ) {
    this._px = _style.px;
    this._small = Math.round(_style.px * NUMBER.unitScale);
    this._tint = _style.tint ?? 0xffffff;
    this.root = _scene.add.container(0, 0);
    let widest = 0;
    for (const ch of NUMBER.glyphs) {
      const w = WIDTHS.get(bakeChar(_scene, this._px, ch)) ?? 0;
      if (isDigit(ch)) widest = Math.max(widest, w);
    }
    this._digitW = widest;
  }

  /** Shows `pre` (small), `main` (big) and `unit` (small); only a change does anything. */
  set(main: string, unit = '', pre = ''): this {
    const shown = `${pre}|${main}|${unit}`;
    if (shown === this._shown) return this;
    const first = this._shown === '';
    this._shown = shown;
    const old = this._chars;
    const chars: BigGlyph[] = [];
    const keys: string[] = [];
    const push = (text: string, small: boolean): void => {
      for (const ch of text) {
        const key = bakeChar(this._scene, small ? this._small : this._px, ch);
        keys.push(key);
        chars.push({ ch, small, w: WIDTHS.get(key) ?? 0 });
      }
    };
    push(pre, true);
    push(main, false);
    push(unit, true);
    this._chars = chars;
    const lay = layBig(
      chars,
      this._digitW,
      this._px * NUMBER.unitGap,
      this._style.align ?? 'centre',
    );
    this._width = lay.width;
    while (this._imgs.length < chars.length) {
      const img = this._scene.make.image({ x: 0, y: 0, key: '__WHITE' }, false);
      this.root.add(img);
      this._imgs.push(img);
    }
    this._imgs.forEach((img, i) => {
      const key = keys[i];
      const g = chars[i];
      img.setVisible(!!key);
      if (!key || !g) return;
      if (img.texture.key !== key) img.setTexture(key);
      img
        .setScale(BAKED_SCALE)
        .setTint(this._tint)
        .setX(lay.xs[i] ?? 0);
      const fromRight = chars.length - 1 - i;
      const was = old[old.length - 1 - fromRight];
      if (this._style.roll && !first && !g.small && isDigit(g.ch) && was?.ch !== g.ch)
        if (!(this._rolls[fromRight] ?? 0))
          // A digit already on its way finishes first, so a fast count flickers past without shaking.
          this._rolls[fromRight] = 1;
    });
    this._rolling = this._rolls.some((r) => r > 0);
    this._stand();
    return this;
  }

  private _stand(): void {
    const n = this._chars.length;
    this._chars.forEach((g, i) => {
      const img = this._imgs[i];
      const p = rollPose(this._rolls[n - 1 - i] ?? 0, this._px);
      img
        ?.setY((g.small ? baselineDrop(this._px, this._small) : 0) + p.dy)
        .setAlpha(p.alpha * (g.small ? NUMBER.unitAlpha : 1));
    });
  }

  /** Steps the rolling digits (nothing to do when all are at rest). */
  update(dtMs: number): void {
    if (!this._rolling) return;
    for (let i = 0; i < this._rolls.length; i++)
      this._rolls[i] = rollStep(this._rolls[i] ?? 0, dtMs);
    this._rolling = this._rolls.some((r) => r > 0);
    this._stand();
  }

  setTint(c: number): this {
    if (c === this._tint) return this;
    this._tint = c;
    for (const img of this._imgs) img.setTint(c);
    return this;
  }

  /** The row's width, logical px, before any scale. */
  get width(): number {
    return this._width;
  }

  destroy(): void {
    this.root.destroy();
  }
}
