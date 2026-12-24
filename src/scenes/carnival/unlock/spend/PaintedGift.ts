/**
 * The painted present (docs/PURSE_ART.md): a chunky pink box with a gold ribbon and bow, closed; at the
 * burst it becomes its two painted halves, the lid with its bow (which flies off) and the open box
 * glowing inside (which falls away with the label), laid exactly over the closed picture
 * (`PURSE_GIFT_LID_AT`, `PURSE_GIFT_BASE_AT`). Drawn in the present's own px (`BOX_W` wide, its feet at
 * `BOX_H / 2`), so `Present` keeps every motion. Until the pictures are in, `Present` draws its own.
 */

import type Phaser from 'phaser';

import { PURSE_ART, PURSE_GIFT_BASE_AT, PURSE_GIFT_LID_AT } from '../../purse/purseArt.data';
import { BOX_H, BOX_W } from './presentArt';

const CLOSED = PURSE_ART.giftClosed;
/** The painted canvas px to the present's px. */
const K = BOX_W / CLOSED.w;
/** The closed picture's top-left corner in the present's px (its feet on the box's bottom). */
const TOP = { x: -BOX_W / 2, y: BOX_H / 2 - CLOSED.h * K };
/** Where the launcher's label sits on the painted box's front, as a share of the closed picture. */
const LABEL_AT = { x: 0.5, y: 0.7 };

export class PaintedGift {
  private readonly _closed: Phaser.GameObjects.Image;
  private readonly _base: Phaser.GameObjects.Image;
  readonly lid: Phaser.GameObjects.Image;
  private _on = false;

  /** The closed box and the open base go in `body` (under its label); the lid in `root`. */
  constructor(
    private readonly _scene: Phaser.Scene,
    body: Phaser.GameObjects.Container,
    root: Phaser.GameObjects.Container,
  ) {
    const make = (): Phaser.GameObjects.Image =>
      _scene.make.image({ x: 0, y: 0, key: '__DEFAULT' }, false).setOrigin(0, 0).setVisible(false);
    this._closed = make();
    this._base = make();
    this.lid = make();
    body.addAt([this._closed, this._base], 0);
    root.add(this.lid);
  }

  /** Whether the painted present is in use this time. */
  get on(): boolean {
    return this._on;
  }

  /** Where the launcher's label goes on the painted box, in the present's px. */
  get labelAt(): { x: number; y: number } {
    return { x: TOP.x + CLOSED.w * K * LABEL_AT.x, y: TOP.y + CLOSED.h * K * LABEL_AT.y };
  }

  /** Puts the closed painted present up if all three pictures are in; false (all hidden) if not. */
  use(): boolean {
    const ready = [CLOSED, PURSE_ART.giftLid, PURSE_ART.giftBase].every((f) =>
      this._scene.textures.exists(f.key),
    );
    this._on = ready;
    if (!ready) {
      for (const o of [this._closed, this._base, this.lid]) o.setVisible(false);
      return false;
    }
    this._closed.setTexture(CLOSED.key).setScale(K).setPosition(TOP.x, TOP.y).setVisible(true);
    this._base
      .setTexture(PURSE_ART.giftBase.key)
      .setScale(K)
      .setPosition(TOP.x + PURSE_GIFT_BASE_AT[0] * K, TOP.y + PURSE_GIFT_BASE_AT[1] * K)
      .setVisible(false);
    const lid = PURSE_ART.giftLid;
    this.lid
      .setTexture(lid.key)
      .setOrigin(0.5, 0.5)
      .setScale(K)
      .setPosition(
        TOP.x + (PURSE_GIFT_LID_AT[0] + lid.w / 2) * K,
        TOP.y + (PURSE_GIFT_LID_AT[1] + lid.h / 2) * K,
      )
      .setRotation(0)
      .setAlpha(1)
      .setVisible(false);
    return true;
  }

  /** The burst: the closed box gives way to its two halves (the caller flies the lid). */
  burst(): void {
    if (!this._on) return;
    this._closed.setVisible(false);
    this._base.setVisible(true);
    this.lid.setVisible(true);
  }
}
