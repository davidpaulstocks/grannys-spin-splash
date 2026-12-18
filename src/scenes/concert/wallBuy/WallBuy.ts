/**
 * Buying on the wall, composed: the quiet readout row (the next musician's progress). The wall is
 * the only place to buy, on every device: the ghost seat buys the musician itself and the blaster
 * crate (CrateBuy) buys the blaster. The buy bar hands this class the state a few times a second.
 */

import type Phaser from 'phaser';

import type { BuyRect } from '../buyBarLayout';
import type { BuyKind } from '../buyOffers';
import { WallBuyReadout, type ReadoutItem } from './WallBuyReadout';
import { wallBuyLayout, type WallBuyLayout } from './wallBuyRules';

/** What one refresh shows. */
export interface WallBuyState {
  /** Per kind: the picture and the price, or a null price when it is not on offer yet. */
  readonly items: Readonly<Record<BuyKind, ReadoutItem>>;
  readonly coins: number;
}

export class WallBuy {
  private _layout: WallBuyLayout;
  private readonly _readout: WallBuyReadout;

  constructor(scene: Phaser.Scene) {
    this._layout = wallBuyLayout();
    this._readout = new WallBuyReadout(scene, this._layout.slots);
  }

  /** Where the gold chip sits. */
  get chipRect(): BuyRect {
    return this._layout.chip;
  }

  /** The window changed shape: every part stands in its new place. */
  relayout(): void {
    this._layout = wallBuyLayout();
    this._readout.place(this._layout.slots);
  }

  /** One refresh. */
  refresh(s: WallBuyState): void {
    this._readout.refresh(s.items, s.coins);
  }

  /** Takes it all away. */
  destroy(): void {
    this._readout.destroy();
  }
}
