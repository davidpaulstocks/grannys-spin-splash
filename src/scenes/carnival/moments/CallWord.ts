/**
 * One callout at a time (NICE! WOW! SUPER! AMAZING! SPLASHTASTIC!), at the pop that earned it: letters
 * spring in one after another, each a little tilted, hold, then fly up and fade. Drawn with baked glyphs
 * (one picture a letter, no Text). `CALLOUT` and `CALLOUTS` hold the numbers and the words.
 */

import type Phaser from 'phaser';

import { bakeGlyph, glyphAdvance } from '../../../ui/GlyphRow';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import { WORD_STROKE } from '../words/WordFace';
import { letterPop } from './momentRules';
import { CALM_FX } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { CALLOUT, MOMENT_DEPTH } from './moments.data';

const TIER = 'displayXL';
const TILT = 0.07;
const WAVE_PX = 7;

interface Letter {
  readonly img: Phaser.GameObjects.Image;
  readonly x: number;
}

export class CallWord {
  private readonly _box: Phaser.GameObjects.Container;
  private _letters: Letter[] = [];
  private _ms = -1;
  private _y = 0;
  private _scale = 1;

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0).setDepth(MOMENT_DEPTH.word).setVisible(false);
  }

  get showing(): boolean {
    return this._ms >= 0;
  }

  /** Shows `word` over (x, y), `size` times the plain callout, its letters in `colours` by turns. */
  show(word: string, x: number, y: number, size: number, colours: readonly string[]): void {
    this._box.removeAll(true);
    this._letters = [];
    let w = 0;
    const keys = [...word].map((ch, i) => {
      const key = bakeGlyph(
        this._scene,
        TIER,
        colours[i % colours.length] ?? '#FFC93C',
        WORD_STROKE,
        ch,
      );
      const at = w;
      w += glyphAdvance(key);
      return { key, x: at };
    });
    const p = view.portrait ? 1 : 0;
    const max = ((view.right - view.left) * CALLOUT.maxWidthShare) / Math.max(1, w);
    this._scale = Math.min(CALLOUT.scale[p] * size * pick(1, CALM_FX.word), max);
    for (const k of keys) {
      const img = this._scene.make.image({ x: 0, y: 0, key: k.key }, false).setScale(0);
      const lx = k.x - w / 2 + (img.width * BAKED_SCALE) / 2;
      img.setPosition(lx, 0);
      this._box.add(img);
      this._letters.push({ img, x: lx });
    }
    const half = (w * this._scale) / 2 + CALLOUT.sidePx;
    // Drawn in from the edges, where the HUD stands and a leaning camera would cut it.
    const at = view.centreX + (x - view.centreX) * CALLOUT.follow;
    this._y = Math.max(
      view.top + CALLOUT.topPx[p],
      Math.min(playBottom() - 40, y - CALLOUT.liftPx),
    );
    this._box
      .setPosition(Math.max(view.left + half, Math.min(view.right - half, at)), this._y)
      .setScale(this._scale)
      .setAlpha(1)
      .setVisible(true);
    this._ms = 0;
  }

  update(dtMs: number): void {
    if (this._ms < 0) return;
    this._ms += dtMs;
    const inMs = (this._letters.length - 1) * CALLOUT.letterGapMs + CALLOUT.letterMs;
    this._letters.forEach((l, i) => {
      const t = this._ms - i * CALLOUT.letterGapMs;
      const wave = Math.sin((this._ms - i * 60) / 90) * WAVE_PX * Math.min(1, t / 300);
      l.img
        .setScale(BAKED_SCALE * letterPop(t))
        .setY(t > 0 ? wave : 0)
        .setRotation((i % 2 ? 1 : -1) * TILT);
    });
    const out = (this._ms - inMs - CALLOUT.holdMs * pick(1, CALM_FX.wordMs)) / CALLOUT.outMs;
    if (out <= 0) return;
    this._box
      .setAlpha(Math.max(0, 1 - out))
      .setY(this._y - 40 * out)
      .setScale(this._scale * (1 + 0.18 * out));
    if (out >= 1) this.hide();
  }

  hide(): void {
    this._ms = -1;
    this._box.setVisible(false);
  }

  destroy(): void {
    this._box.destroy(true);
  }
}
