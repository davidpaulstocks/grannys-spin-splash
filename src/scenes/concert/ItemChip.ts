/**
 * The "next one now" chip: a small gold clapperboard plate in the buy bar's reserved slot, shown
 * when the next musician, blaster or helper costs more than the bank but at least half of it is
 * held, with the item's own picture on its corner so it is plain what the video buys. Tapping it
 * asks for the rewarded video; only a video that was shown calls `onWatched`. Each item is offered
 * once (its key goes into `itemOffers` when its video was watched): no timer. Baked pictures only.
 */

import type Phaser from 'phaser';

import type { InputManager } from '../../systems/InputManager';
import { addBaked } from '../../utils/bake';
import { BAR_DEPTH } from './buyBar.data';
import type { BuyRect } from './buyBarLayout';
import type { BuyKind } from './buyOffers';
import { CHIP_ICON_RADIUS, CHIP_PICTURE_BOX } from './gramophone.data';
import { CHIP_KEY, CLAPPER_KEY, ensureChip } from './gramophoneArt';
import { rewardedOffered } from '../../systems/funnel';
import { askRewarded, itemOffers } from './rewardedAsk';
import { rewardedPacer } from './rewardedPacer';
import { uiKey } from './uiArt';

const PICTURE_INSET = 26;
const POP_MS = 260;
const PRESS_SCALE = 0.94;

export class ItemChip {
  private readonly _box: Phaser.GameObjects.Container;
  private _plate: Phaser.GameObjects.Image;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _pictureKey: string | null = null;
  private _kind: BuyKind | null = null;
  private _key: string | null = null;
  private _announced: string | null = null;
  private _size: number;
  /** The chip's scale in its slot: 1 in the 128 px corner slot, less in the mouse-mode row. */
  private _unit = 1;

  constructor(
    private readonly _scene: Phaser.Scene,
    rect: BuyRect,
    _input: InputManager,
    private readonly _onWatched: (kind: BuyKind) => void,
  ) {
    this._size = rect.width;
    const painted = uiKey(_scene, 'clapper');
    let parts: Phaser.GameObjects.Image[];
    if (painted) {
      // The painted gold clapperboard coin is the whole chip.
      const coin = _scene.add.image(0, 0, painted);
      this._plate = coin.setScale(this._size / Math.max(coin.width, coin.height));
      parts = [this._plate];
    } else {
      ensureChip(_scene, this._size, CHIP_ICON_RADIUS);
      this._plate = addBaked(_scene, `${CHIP_KEY}|${Math.round(this._size)}`);
      parts = [this._plate, addBaked(_scene, CLAPPER_KEY)];
    }
    this._box = _scene.add
      .container(rect.x + rect.width / 2, rect.y + rect.height / 2, parts)
      .setDepth(BAR_DEPTH)
      .setVisible(false);
    const zone = _scene.add
      .zone(0, 0, this._size, this._size)
      .setInteractive({ useHandCursor: true });
    this._box.add(zone);
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      _input.claimPointer(pointer.id);
      this._box.setScale(PRESS_SCALE * this._unit);
    });
    zone.on('pointerup', () => {
      this._box.setScale(this._unit);
      void this._ask();
    });
    zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
      _input.releasePointer(pointer.id);
      this._box.setScale(this._unit);
    });
  }

  /** The item the chip is offered for now, or null. */
  get kind(): BuyKind | null {
    return this._kind;
  }

  /** True while the chip is on screen. */
  get visible(): boolean {
    return this._box.visible;
  }

  /** Moves the chip to a new slot (the window changed shape). */
  place(rect: BuyRect): void {
    this._box.setPosition(rect.x + rect.width / 2, rect.y + rect.height / 2);
    this._unit = rect.width / this._size;
    if (this._box.visible) this._box.setScale(this._unit);
  }

  /** Shows the chip for `kind` (with its picture's texture key), or hides it when null. */
  show(kind: BuyKind | null, pictureKey: string | null, key: string | null = null): void {
    this._kind = kind;
    this._key = key;
    if (kind === null) {
      if (this._box.visible) this._box.setVisible(false);
      return;
    }
    this._setPicture(pictureKey);
    if (key !== null && key !== this._announced) {
      this._announced = key;
      rewardedOffered('item', 'visible');
    }
    if (this._box.visible) return;
    this._box.setVisible(true).setScale(0);
    this._scene.tweens.add({
      targets: this._box,
      scale: this._unit,
      duration: POP_MS,
      ease: 'Back.easeOut',
    });
  }

  /** Takes the chip away. */
  destroy(): void {
    rewardedPacer.release('chip');
    this._box.destroy();
  }

  private _setPicture(key: string | null): void {
    const usable = key && this._scene.textures.exists(key) ? key : null;
    if (usable === this._pictureKey) return;
    this._pictureKey = usable;
    this._picture?.destroy();
    this._picture = null;
    if (!usable) return;
    const image = this._scene.add.image(
      this._size / 2 - PICTURE_INSET,
      -this._size / 2 + PICTURE_INSET,
      usable,
    );
    image.setScale(Math.min(CHIP_PICTURE_BOX / image.width, CHIP_PICTURE_BOX / image.height));
    this._picture = image;
    this._box.add(image);
  }

  private async _ask(): Promise<void> {
    const kind = this._kind;
    const key = this._key;
    if (kind === null || key === null || itemOffers.has(key)) return;
    rewardedOffered('item', 'interact');
    if (!(await askRewarded(this._scene, 'item'))) return;
    itemOffers.add(key);
    this._onWatched(kind);
  }
}
