/**
 * The quiet readout row of mouse-mode buying: three small non-interactive icons (the next
 * musician, blaster and helper) each with a bar of how much of its price the bank holds, so the
 * player always sees the next goals. Greener and full when affordable.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { BuyRect } from '../buyBarLayout';
import type { BuyKind } from '../buyOffers';
import { plate, pixel } from './wallBuyArt';
import {
  READOUT_DEPTH,
  SLOT_BAR_HEIGHT,
  SLOT_PICTURE_SHARE,
  SLOT_SHORT_ALPHA,
} from './wallBuy.data';

const KINDS: readonly BuyKind[] = ['seat', 'blaster', 'helper'];
const BAR_INSET = 10;
const BAR_FROM_BOTTOM = 10;
const TRACK_ALPHA = 0.3;

/** One slot of the row. */
interface Slot {
  readonly box: Phaser.GameObjects.Container;
  readonly fill: Phaser.GameObjects.Image;
  readonly track: Phaser.GameObjects.Image;
  picture: Phaser.GameObjects.Image | null;
  pictureKey: string | null;
  size: number;
}

/** What a slot shows: its picture's key and the price, or null price for nothing to buy. */
export interface ReadoutItem {
  readonly picture: string | null;
  readonly price: number | null;
}

export class WallBuyReadout {
  private readonly _slots = new Map<BuyKind, Slot>();
  private _active = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    rects: Readonly<Record<BuyKind, BuyRect>>,
  ) {
    this.place(rects);
  }

  /** Stands each slot in its rectangle (rebuilt, as a slot's baked plate is size-specific). */
  place(rects: Readonly<Record<BuyKind, BuyRect>>): void {
    for (const kind of KINDS) {
      this._slots.get(kind)?.box.destroy();
      const rect = rects[kind];
      const track = pixel(this._scene).setTint(COLOUR.ink).setAlpha(TRACK_ALPHA);
      const fill = pixel(this._scene).setOrigin(0, 0.5).setTint(COLOUR.sunnyGold);
      const barW = rect.width - BAR_INSET * 2;
      const barY = rect.height / 2 - BAR_FROM_BOTTOM;
      track.setPosition(0, barY).setDisplaySize(barW, SLOT_BAR_HEIGHT);
      fill.setPosition(-barW / 2, barY).setDisplaySize(0, SLOT_BAR_HEIGHT);
      const box = this._scene.add
        .container(rect.x + rect.width / 2, rect.y + rect.height / 2, [
          plate(this._scene, rect.width, rect.height, COLOUR.cloud),
          track,
          fill,
        ])
        .setDepth(READOUT_DEPTH)
        .setVisible(false);
      this._slots.set(kind, {
        box,
        fill,
        track,
        picture: null,
        pictureKey: null,
        size: rect.width,
      });
    }
  }

  /** The row is shown (mouse mode) or put away (a finger is in use). */
  setActive(on: boolean): void {
    this._active = on;
    if (!on) for (const slot of this._slots.values()) slot.box.setVisible(false);
  }

  /** One refresh: each slot's picture and how much of its price `coins` covers. */
  refresh(items: Readonly<Record<BuyKind, ReadoutItem>>, coins: number): void {
    for (const kind of KINDS) {
      const slot = this._slots.get(kind);
      if (!slot) continue;
      const item = items[kind];
      slot.box.setVisible(this._active && item.price !== null);
      if (item.price === null) continue;
      this._setPicture(slot, item.picture);
      const share = Math.min(1, coins / Math.max(1, item.price));
      slot.fill
        .setDisplaySize((slot.size - BAR_INSET * 2) * share, SLOT_BAR_HEIGHT)
        .setTint(share >= 1 ? COLOUR.mintGreen : COLOUR.sunnyGold);
      slot.box.setAlpha(share >= 1 ? 1 : SLOT_SHORT_ALPHA);
    }
  }

  /** Takes the row away. */
  destroy(): void {
    for (const slot of this._slots.values()) slot.box.destroy();
    this._slots.clear();
  }

  private _setPicture(slot: Slot, key: string | null): void {
    const usable = key && this._scene.textures.exists(key) ? key : null;
    if (usable === slot.pictureKey && slot.picture) return;
    slot.pictureKey = usable;
    slot.picture?.destroy();
    slot.picture = null;
    if (!usable) return;
    const image = this._scene.add.image(0, -SLOT_BAR_HEIGHT, usable);
    const box = slot.size * SLOT_PICTURE_SHARE;
    image.setScale(Math.min(box / image.width, box / image.height));
    slot.picture = image;
    slot.box.add(image);
  }
}
