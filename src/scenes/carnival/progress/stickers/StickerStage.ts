/**
 * The one sticker on screen (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4,
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md "Stickers, the bold style"): a die-cut picture (drawn, or one
 * of the painted ones once loaded) and, when it has one, a shout in chunky extruded letters on a word
 * plate (`StickerWord`); a typographic sticker is the plate alone, bigger. A chain sticker carries the
 * chain's length in its middle. It springs in where the player is looking (overshoots, settles on a
 * slight tilt), wobbles gently while a shine sweeps across it and sparkles twinkle (`StickerFlair`),
 * then flies to where that progress lives (the cage, the hearts, the villain's hoard), shrinking as it
 * lands, or fades where it is. Nothing to press.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { COLOUR_HEX } from '../../../../utils/colour';
import { loadPictures } from '../../../../utils/onDemandArt';
import { view } from '../../../../utils/view';
import { WordFace } from '../../words/WordFace';
import { bakeSticker, STICKER_R, stickerScale } from './stickerArt';
import { StickerFlair } from './StickerFlair';
import { StickerWord } from './StickerWord';
import {
  PAINTED,
  isPainted,
  paintedKey,
  paintedPath,
  type PaintedArt,
} from './paintedStickers.data';
import { STICKER, type StickerArt, type StickerKind } from './stickers.data';
import { keepInside, stickerSpring, type Pt } from './stickerRules';
import type { Toast } from './toastPool.data';

interface Live {
  readonly kind: StickerKind;
  readonly toast: Toast;
  readonly at: Pt;
  readonly home: Pt | null;
  readonly tilt: number;
  readonly painted: boolean;
  t: number;
}

const COUNT_COLOUR = COLOUR_HEX.sunnyGold;
/** The chain's length in the middle, a share of the sticker's height. */
const COUNT_SHARE = 0.34;
/** The shine's reach, a share of the sticker's height: a drawn badge, and a painted picture (narrower shapes). */
const SHINE_R = { drawn: 0.4, painted: 0.3 } as const;

export class StickerStage {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _word: StickerWord;
  private readonly _count: WordFace;
  private readonly _flair: StickerFlair;
  private readonly _trail: Phaser.GameObjects.Image | null;
  private _live: Live | null = null;
  private _side = 1;
  /** A sticker reached its home: the home is told (it may pop). */
  onLanded: ((kind: StickerKind) => void) | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0).setDepth(STICKER.depth).setVisible(false);
    this._img = _scene.add.image(0, 0, bakeSticker(_scene, 'stone'));
    this._box.add(this._img);
    this._word = new StickerWord(_scene, STICKER.depth + 1);
    this._count = new WordFace(_scene).setDepth(STICKER.depth + 5);
    this._flair = new StickerFlair(_scene, STICKER.depth + 6);
    // Every glyph a sticker can show is drawn now, so none is drawn in a busy frame.
    this._count.setWord('x0123456789', COUNT_COLOUR).setVisible(false);
    // A faint copy that trails the flight home (left out on a slow phone).
    this._trail = LOW_POWER
      ? null
      : _scene.add
          .image(0, 0, bakeSticker(_scene, 'stone'))
          .setDepth(STICKER.depth - 1)
          .setVisible(false);
    // The painted pictures come behind the play; until each is in, its sticker wears its drawn fallback.
    const arts = Object.keys(PAINTED) as PaintedArt[];
    loadPictures(
      _scene,
      arts.map((a) => ({ key: paintedKey(a), path: paintedPath(a) })),
      () => undefined,
    );
  }

  /** A sticker is on screen. */
  get showing(): boolean {
    return this._live !== null;
  }

  /** The sticker's height for this screen, px. */
  static height(): number {
    return STICKER.hPx[view.portrait ? 'portrait' : 'landscape'];
  }

  /** The texture for `art` now: the painted picture once loaded, else the drawn one. */
  private _texture(art: Toast['art']): { key: string; painted: boolean } {
    if (isPainted(art)) {
      const key = paintedKey(art);
      if (this._scene.textures.exists(key)) return { key, painted: true };
      return { key: bakeSticker(this._scene, PAINTED[art].fallback), painted: false };
    }
    return { key: bakeSticker(this._scene, art as StickerArt), painted: false };
  }

  /** Shows `kind` wearing `toast` at `at`; it flies to `home` (null: it fades); `count` is a chain's length for its middle. */
  show(kind: StickerKind, toast: Toast, at: Pt, home: Pt | null, count = 0): void {
    const tex = this._texture(toast.art);
    const big = toast.art === 'word';
    this._img.setTexture(tex.key).setVisible(!big);
    this._trail?.setTexture(tex.key);
    this._word.set(
      toast.word,
      isPainted(toast.art) ? 'trophy' : (toast.art as StickerArt),
      toast.id.length,
    );
    const showCount = count > 0 && toast.art === 'chain';
    this._count.setWord(showCount ? `x${count}` : '', COUNT_COLOUR);
    this._side = -this._side;
    this._live = {
      kind,
      toast,
      at,
      home,
      tilt: STICKER.tilt * this._side,
      t: 0,
      painted: tex.painted,
    };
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
      this._word.hide();
      this._count.setVisible(false);
      this._flair.hide();
      this._trail?.setVisible(false);
      if (l.home) this.onLanded?.(l.kind);
    }
  }

  /** Lays the sticker out at its age; true when it is over. */
  private _place(l: Live): boolean {
    const h = StickerStage.height();
    const big = l.toast.art === 'word';
    const base =
      stickerScale(this._scene, this._img.texture.key, h) * (l.painted ? STICKER.paintedGrow : 1);
    const inEnd = STICKER.inMs;
    const holdEnd = inEnd + STICKER.holdMs;
    const outMs = l.home ? STICKER.flyMs : STICKER.fadeMs;
    if (l.t >= holdEnd + outMs) return true;
    let x = l.at.x;
    let y = l.at.y;
    let s: number;
    let a = 1;
    // The hold's wobble: a small swing about the tilt and a breath of scale.
    let rot = l.tilt + Math.sin(l.t / 120) * 0.035 * Math.exp(-(l.t - inEnd) / 500);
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
    } else s = 1 + 0.025 * Math.sin((l.t - inEnd) / 90) * Math.exp(-(l.t - inEnd) / 300);
    this._box
      .setVisible(!big)
      .setPosition(x, y)
      .setScale(base * s)
      .setRotation(rot)
      .setAlpha(a);
    const fit = this._word.fit(
      (h * s) / (STICKER_R * 2),
      (view.right - view.left) * STICKER.maxWordShare * s,
    );
    const wx = keepInside(x, fit.half, view.left, view.right, STICKER.edgePx);
    if (big) x = wx;
    const wy = big ? y : y + h * STICKER.wordDrop * s;
    this._word.lay(wx, wy, fit.unit, big ? rot : -rot * 0.6, a);
    const shineR = big ? 0 : h * (l.painted ? SHINE_R.painted : SHINE_R.drawn) * s;
    this._flair.lay(x, y, h * s, rot, l.t < holdEnd ? l.t - inEnd : -1, shineR, a);
    const cs = (h * COUNT_SHARE * s) / Math.max(1, this._count.height);
    this._count
      .setVisible(this._count.text !== '' && a > 0.01)
      .setPosition(x, y)
      .setScale(cs)
      .setRotation(rot)
      .setAlpha(a);
    const flying = l.home !== null && l.t >= holdEnd;
    if (this._trail) {
      const k = flying ? (l.t - holdEnd) / outMs : 0;
      this._trail
        .setVisible(flying && k > 0.15 && !big)
        .setPosition(l.at.x + (x - l.at.x) * 0.7, l.at.y + (y - l.at.y) * 0.7)
        .setScale(base * s * 0.9)
        .setAlpha(0.35 * (1 - k));
    }
    return false;
  }

  destroy(): void {
    this._box.destroy();
    this._word.destroy();
    this._count.destroy();
    this._flair.destroy();
    this._trail?.destroy();
  }
}
