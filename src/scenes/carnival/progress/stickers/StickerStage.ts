/**
 * The one sticker on screen (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4): a baked picture and,
 * when it has one, a shout of at most five letters in the floating words' own baked glyphs. It springs
 * in where the player is looking, holds half a second, then flies to where that progress lives (the
 * cage, the hearts, the villain's hoard), shrinking as it lands, or fades where it is. Nothing to press.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { WordFace } from '../../words/WordFace';
import { STICKER_R, bakeSticker } from './stickerArt';
import { STICKER, STICKERS, type StickerKind } from './stickers.data';
import type { Pt } from './stickerRules';

interface Live {
  readonly kind: StickerKind;
  readonly at: Pt;
  readonly home: Pt | null;
  t: number;
}

export class StickerStage {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _word: WordFace;
  private readonly _trail: Phaser.GameObjects.Image | null;
  private _live: Live | null = null;
  /** A sticker reached its home: the home is told (it may pop). */
  onLanded: ((kind: StickerKind) => void) | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0).setDepth(STICKER.depth).setVisible(false);
    this._img = _scene.add.image(0, 0, bakeSticker(_scene, 'stone'));
    this._word = new WordFace(_scene).setDepth(STICKER.depth + 1);
    this._word.setVisible(false);
    this._box.add(this._img);
    // A faint copy that trails the flight home (left out on a slow phone).
    this._trail = LOW_POWER
      ? null
      : _scene.add
          .image(0, 0, bakeSticker(_scene, 'stone'))
          .setDepth(STICKER.depth - 1)
          .setVisible(false);
  }

  /** A sticker is on screen. */
  get showing(): boolean {
    return this._live !== null;
  }

  /** The sticker's height for this screen, px. */
  static height(): number {
    return STICKER.hPx[view.portrait ? 'portrait' : 'landscape'];
  }

  /** Shows `kind` at `at`; it flies to `home` (null: it fades). */
  show(kind: StickerKind, at: Pt, home: Pt | null): void {
    const spec = STICKERS[kind];
    const key = bakeSticker(this._scene, spec.art);
    this._img.setTexture(key);
    this._trail?.setTexture(key);
    if (spec.word) this._word.setWord(spec.word, COLOUR_HEX.sunnyGold);
    this._live = { kind, at, home, t: 0 };
    this._place(this._live);
  }

  /** Per frame, `dtMs` real ms. */
  update(dtMs: number): void {
    const l = this._live;
    if (!l) return;
    l.t += dtMs;
    if (this._place(l)) {
      this._live = null;
      this._box.setVisible(false);
      this._word.setVisible(false);
      this._trail?.setVisible(false);
      if (l.home) this.onLanded?.(l.kind);
    }
  }

  /** Lays the sticker out at its age; true when it is over. */
  private _place(l: Live): boolean {
    const h = StickerStage.height();
    const base = (BAKED_SCALE * h) / (STICKER_R * 2);
    const inEnd = STICKER.inMs;
    const holdEnd = inEnd + STICKER.holdMs;
    const outMs = l.home ? STICKER.flyMs : STICKER.fadeMs;
    if (l.t >= holdEnd + outMs) return true;
    let x = l.at.x;
    let y = l.at.y;
    let s = 1;
    let a = 1;
    let rot = Math.sin(l.t / 140) * 0.05;
    if (l.t < inEnd) {
      // Springs in from 0.6 with a little overshoot.
      const k = l.t / inEnd;
      s = STICKER.fromScale + (1 - STICKER.fromScale) * backOut(k);
      rot = (1 - k) * -0.25;
    } else if (l.t >= holdEnd) {
      const k = (l.t - holdEnd) / outMs;
      if (l.home) {
        const e = k * k * (3 - 2 * k);
        x = l.at.x + (l.home.x - l.at.x) * e;
        y = l.at.y + (l.home.y - l.at.y) * e - Math.sin(k * Math.PI) * 40;
        s = 1 + (STICKER.landScale - 1) * e;
      } else a = 1 - k;
    }
    this._box
      .setVisible(true)
      .setPosition(x, y)
      .setScale(base * s)
      .setRotation(rot)
      .setAlpha(a);
    const spec = STICKERS[l.kind];
    const wordH = h * STICKER.wordShare * s;
    this._word
      .setVisible(spec.word !== null && a > 0.01)
      .setPosition(x, y + h * STICKER.wordDrop * s)
      .setScale(wordH / Math.max(1, this._word.height))
      .setAlpha(a);
    const flying = l.home !== null && l.t >= holdEnd;
    if (this._trail) {
      const k = flying ? (l.t - holdEnd) / outMs : 0;
      this._trail
        .setVisible(flying && k > 0.15)
        .setPosition(l.at.x + (x - l.at.x) * 0.7, l.at.y + (y - l.at.y) * 0.7)
        .setScale(base * s * 0.9)
        .setAlpha(0.35 * (1 - k));
    }
    return false;
  }

  destroy(): void {
    this._box.destroy();
    this._word.destroy();
    this._trail?.destroy();
  }
}

function backOut(k: number): number {
  const c = 1.70158;
  const t = k - 1;
  return 1 + (c + 1) * t * t * t + c * t * t;
}
