/**
 * A friend's face beside the banner word that names them ("FREE FERN!"): one image of the friend's own
 * painted picture, nothing drawn per frame, so a player who reads no English still sees who to free.
 * It also fits a banner (with its face) that would run past the screen's edges.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';

let wanted: { readonly text: string; readonly key: string } | null = null;

/** The next banner reading `text` wears the picture `key` beside it (null: no face). */
export function setBannerFace(text: string, key: string | null): void {
  wanted = key ? { text, key } : null;
}

/** The face's height against the word's, the gap between them and the room kept at each edge (clear of the side strips), px. */
const FACE_SHARE = 1.6;
const GAP_PX = 14;
const EDGE_PX = 90;
/** The banner's largest scale while it swells (`CarnivalHud._bannerFrame`). */
const PEAK = 1.2;

export class BannerFace {
  private _img: Phaser.GameObjects.Image | null = null;
  private _on = false;
  private _base = 1;
  private _faceW = 0;
  private _x0: number | null = null;
  /** The banner's scale factor so it (and its face) fits the screen at its peak; 1 when it fits. */
  fit = 1;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _depth: number,
  ) {}

  /** The banner `t` has just been given its text: the face goes beside it when it names a friend. */
  show(t: Phaser.GameObjects.Text): void {
    if (this._x0 === null) this._x0 = t.x;
    const w = wanted;
    const key = w && w.text === t.text && this._scene.textures.exists(w.key) ? w.key : null;
    this._on = key !== null;
    this._faceW = 0;
    if (key) {
      if (!this._img) this._img = this._scene.add.image(0, 0, key).setDepth(this._depth);
      else this._img.setTexture(key);
      this._base = (t.height * FACE_SHARE) / Math.max(1, this._img.frame.height);
      this._faceW = this._img.frame.width * this._base + GAP_PX;
    }
    this.fit = Math.min(1, (view.width - 2 * EDGE_PX) / ((t.width + this._faceW) * PEAK));
    this.frame(t);
  }

  /** One frame: the face follows the banner's scale, alpha and place, and the pair stays centred. */
  frame(t: Phaser.GameObjects.Text): void {
    if (this._x0 === null) return;
    const s = t.scaleX;
    const on = this._on && t.visible;
    t.x = this._x0 + (on ? (this._faceW * s) / 2 : 0);
    if (!this._img) return;
    this._img.setVisible(on);
    if (!on) return;
    const imgW = this._img.frame.width * this._base * s;
    this._img
      .setScale(this._base * s)
      .setAlpha(t.alpha)
      .setPosition(t.x - (t.width * s) / 2 - GAP_PX * s - imgW / 2, t.y);
  }

  destroy(): void {
    this._img?.destroy();
    this._img = null;
    wanted = null;
  }
}
