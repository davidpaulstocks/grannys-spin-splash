/**
 * The one sticker on screen (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4,
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md): a die-cut picture and, when it has one, a shout of at most
 * five letters on a pink ribbon, in the floating words' own baked glyphs; a chain sticker carries the
 * chain's length in its middle. It springs in where the player is looking (overshoots, settles on a
 * slight tilt), holds, then flies to where that progress lives (the cage, the hearts, the villain's
 * hoard), shrinking as it lands, or fades where it is. Nothing to press.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { WordFace } from '../../words/WordFace';
import { RIBBON, bakeRibbon, bakeSticker, stickerScale } from './stickerArt';
import { STICKER, STICKERS, type StickerKind } from './stickers.data';
import { stickerSpring, type Pt } from './stickerRules';

interface Live {
  readonly kind: StickerKind;
  readonly at: Pt;
  readonly home: Pt | null;
  readonly tilt: number;
  t: number;
}

const WORD_COLOUR = COLOUR_HEX.cloud;
const COUNT_COLOUR = COLOUR_HEX.sunnyGold;
/** The chain's length in the middle, a share of the sticker's height. */
const COUNT_SHARE = 0.34;
/** The ribbon reaches this far past the word each side, px, and is this much taller than it. */
const RIBBON_PAD = 34;
const RIBBON_TALL = 1.12;

export class StickerStage {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _ribbon: Phaser.GameObjects.Image;
  private readonly _word: WordFace;
  private readonly _count: WordFace;
  private readonly _trail: Phaser.GameObjects.Image | null;
  private _live: Live | null = null;
  private _side = 1;
  /** A sticker reached its home: the home is told (it may pop). */
  onLanded: ((kind: StickerKind) => void) | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0).setDepth(STICKER.depth).setVisible(false);
    this._img = _scene.add.image(0, 0, bakeSticker(_scene, 'stone'));
    this._box.add(this._img);
    this._ribbon = _scene.add
      .image(0, 0, bakeRibbon(_scene))
      .setDepth(STICKER.depth + 1)
      .setVisible(false);
    this._word = new WordFace(_scene).setDepth(STICKER.depth + 2);
    this._count = new WordFace(_scene).setDepth(STICKER.depth + 2);
    // Every glyph a sticker can show is drawn now, so none is drawn in a busy frame.
    this._word.setWord('NICE!WOW!SUPER!COOL!GREAT!PRO!', WORD_COLOUR).setVisible(false);
    this._count.setWord('x0123456789', COUNT_COLOUR).setVisible(false);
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

  /** Shows `kind` at `at`; it flies to `home` (null: it fades); `count` is a chain's length to show in its middle. */
  show(kind: StickerKind, at: Pt, home: Pt | null, count = 0): void {
    const spec = STICKERS[kind];
    const key = bakeSticker(this._scene, spec.art);
    this._img.setTexture(key);
    this._trail?.setTexture(key);
    if (spec.word) this._word.setWord(spec.word, WORD_COLOUR);
    this._count.setWord(count > 0 ? `x${count}` : '', COUNT_COLOUR);
    this._side = -this._side;
    this._live = { kind, at, home, tilt: STICKER.tilt * this._side, t: 0 };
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
      this._ribbon.setVisible(false);
      this._word.setVisible(false);
      this._count.setVisible(false);
      this._trail?.setVisible(false);
      if (l.home) this.onLanded?.(l.kind);
    }
  }

  /** Lays the sticker out at its age; true when it is over. */
  private _place(l: Live): boolean {
    const h = StickerStage.height();
    const base = stickerScale(this._scene, this._img.texture.key, h);
    const inEnd = STICKER.inMs;
    const holdEnd = inEnd + STICKER.holdMs;
    const outMs = l.home ? STICKER.flyMs : STICKER.fadeMs;
    if (l.t >= holdEnd + outMs) return true;
    let x = l.at.x;
    let y = l.at.y;
    let s = 1;
    let a = 1;
    let rot = l.tilt + Math.sin(l.t / 260) * 0.02;
    if (l.t < inEnd) {
      const sp = stickerSpring(l.t / inEnd, STICKER.fromScale, l.tilt);
      s = sp.s;
      rot = sp.rot;
    } else if (l.t >= holdEnd) {
      const k = (l.t - holdEnd) / outMs;
      if (l.home) {
        const e = k * k * (3 - 2 * k);
        x = l.at.x + (l.home.x - l.at.x) * e;
        y = l.at.y + (l.home.y - l.at.y) * e - Math.sin(k * Math.PI) * 40;
        s = 1 + (STICKER.landScale - 1) * e;
      } else {
        a = 1 - k;
        s = 1 + 0.08 * k;
      }
    }
    this._box
      .setVisible(true)
      .setPosition(x, y)
      .setScale(base * s)
      .setRotation(rot)
      .setAlpha(a);
    this._layWords(l, x, y, h, s, rot, a);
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

  /** The shout on its ribbon under the picture, and a chain's length in its middle. */
  private _layWords(
    l: Live,
    x: number,
    y: number,
    h: number,
    s: number,
    rot: number,
    a: number,
  ): void {
    const spec = STICKERS[l.kind];
    const word = spec.word !== null && a > 0.01;
    const wordH = h * STICKER.wordShare * s;
    const wy = y + h * STICKER.wordDrop * s;
    const ws = wordH / Math.max(1, this._word.height);
    this._word
      .setVisible(word)
      .setPosition(x, wy)
      .setScale(ws)
      .setRotation(rot * 0.5)
      .setAlpha(a);
    this._ribbon
      .setVisible(word)
      .setPosition(x, wy + wordH * 0.04)
      .setScale(
        (BAKED_SCALE * (this._word.width * ws + RIBBON_PAD * 2 * s)) / (RIBBON.halfW * 2),
        (BAKED_SCALE * wordH * RIBBON_TALL) / (RIBBON.halfH * 2),
      )
      .setRotation(rot * 0.5)
      .setAlpha(a);
    const cs = (h * COUNT_SHARE * s) / Math.max(1, this._count.height);
    this._count
      .setVisible(this._count.text !== '' && a > 0.01)
      .setPosition(x, y)
      .setScale(cs)
      .setRotation(rot)
      .setAlpha(a);
  }

  destroy(): void {
    this._box.destroy();
    this._ribbon.destroy();
    this._word.destroy();
    this._count.destroy();
    this._trail?.destroy();
  }
}
