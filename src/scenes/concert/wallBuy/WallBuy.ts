/**
 * Buying on the wall, composed: the quiet readout row and the blaster target on the rig (the ghost
 * seat buys the musician itself). The wall is the only place to buy, on every device. The buy bar
 * hands this class the state a few times a second.
 */

import type Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { formatCount } from '../../../utils/formatCount';
import type { BuyRect } from '../buyBarLayout';
import type { BuyKind } from '../buyOffers';
import { RigBuyTarget } from './RigBuyTarget';
import { WallBuyReadout, type ReadoutItem } from './WallBuyReadout';
import { wallBuyLayout, type WallBuyLayout } from './wallBuyRules';

/** What one refresh shows. */
export interface WallBuyState {
  /** Per kind: the picture and the price, or a null price when it is not on offer yet. */
  readonly items: Readonly<Record<BuyKind, ReadoutItem>>;
  readonly coins: number;
  /** A purchase is under way: nothing can be bought. */
  readonly busy: boolean;
}

export class WallBuy {
  private _layout: WallBuyLayout;
  private readonly _readout: WallBuyReadout;
  private readonly _rig: RigBuyTarget;

  constructor(scene: Phaser.Scene, input: InputManager, onPress: (kind: BuyKind) => void) {
    this._layout = wallBuyLayout();
    this._readout = new WallBuyReadout(scene, this._layout.slots);
    this._rig = new RigBuyTarget(scene, input, () => onPress('blaster'));
    this._rig.place(this._layout.rig);
  }

  /** Where the gold chip sits. */
  get chipRect(): BuyRect {
    return this._layout.chip;
  }

  /** The window changed shape: every part stands in its new place. */
  relayout(): void {
    this._layout = wallBuyLayout();
    this._readout.place(this._layout.slots);
    this._rig.place(this._layout.rig);
  }

  /** One refresh. */
  refresh(s: WallBuyState): void {
    this._readout.refresh(s.items, s.coins);
    const blaster = s.items.blaster;
    const canBlaster = blaster.price !== null && s.coins >= blaster.price && !s.busy;
    this._rig.set(canBlaster, blaster.price === null ? '' : formatCount(blaster.price, 7));
  }

  /** Where a pour or a hand for `kind` should fly to (the ghost seat's own point is used for a musician). */
  point(kind: BuyKind): { x: number; y: number } | null {
    return kind === 'blaster' ? this._rig.point : null;
  }

  /** A purchase of `kind` was made. */
  pop(kind: BuyKind): void {
    if (kind === 'blaster') this._rig.pop();
  }

  /** Takes it all away. */
  destroy(): void {
    this._readout.destroy();
    this._rig.destroy();
  }
}
