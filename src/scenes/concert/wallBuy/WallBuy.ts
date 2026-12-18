/**
 * Mouse-mode buying on the wall, composed: the quiet readout row, the blaster target on the rig and
 * the floating helper bubble (the ghost seat buys the musician itself). The buy bar owns the
 * decision of which mode is on and hands this class the state a few times a second; all three
 * parts hide completely in finger mode.
 */

import type Phaser from 'phaser';

import type { InputManager } from '../../../systems/InputManager';
import { formatCount } from '../../../utils/formatCount';
import type { BuyRect } from '../buyBarLayout';
import type { BuyKind } from '../buyOffers';
import { HelperBubble } from './HelperBubble';
import { RigBuyTarget } from './RigBuyTarget';
import { WallBuyReadout, type ReadoutItem } from './WallBuyReadout';
import { wallBuyLayout, type GhostPlace, type WallBuyLayout } from './wallBuyRules';

/** What one refresh shows. */
export interface WallBuyState {
  /** Per kind: the picture and the price, or a null price when it is not on offer yet. */
  readonly items: Readonly<Record<BuyKind, ReadoutItem>>;
  readonly coins: number;
  /** A purchase is under way: nothing can be bought. */
  readonly busy: boolean;
  /** The ghost seat's place, or null when the band is full. */
  readonly ghost: GhostPlace | null;
}

export class WallBuy {
  private _layout: WallBuyLayout;
  private _active = false;
  private _ghost: GhostPlace | null = null;
  private readonly _readout: WallBuyReadout;
  private readonly _rig: RigBuyTarget;
  private readonly _bubble: HelperBubble;

  constructor(scene: Phaser.Scene, input: InputManager, onPress: (kind: BuyKind) => void) {
    this._layout = wallBuyLayout(null);
    this._readout = new WallBuyReadout(scene, this._layout.slots);
    this._rig = new RigBuyTarget(scene, input, () => onPress('blaster'));
    this._rig.place(this._layout.rig);
    this._bubble = new HelperBubble(scene, input, () => onPress('helper'));
  }

  /** Where the gold chip sits in mouse mode. */
  get chipRect(): BuyRect {
    return this._layout.chip;
  }

  /** Mouse mode on or off. */
  setActive(on: boolean): void {
    this._active = on;
    this._readout.setActive(on);
    if (!on) {
      this._rig.set(false, '');
      this._bubble.show(null, null, null);
    }
  }

  /** The window changed shape: every part stands in its new place. */
  relayout(): void {
    this._layout = wallBuyLayout(this._ghost);
    this._readout.place(this._layout.slots);
    this._rig.place(this._layout.rig);
  }

  /** One refresh. */
  refresh(s: WallBuyState): void {
    if (!this._active) return;
    const ghostMoved =
      s.ghost?.x !== this._ghost?.x || s.ghost?.y !== this._ghost?.y || !!s.ghost !== !!this._ghost;
    this._ghost = s.ghost;
    if (ghostMoved) this._layout = wallBuyLayout(s.ghost);
    this._readout.refresh(s.items, s.coins);
    const blaster = s.items.blaster;
    const canBlaster = blaster.price !== null && s.coins >= blaster.price && !s.busy;
    this._rig.set(canBlaster, blaster.price === null ? '' : formatCount(blaster.price, 7));
    const helper = s.items.helper;
    const canHelper = helper.price !== null && s.coins >= helper.price && !s.busy;
    this._bubble.show(this._layout.bubble, canHelper ? helper.price : null, helper.picture);
  }

  /** Where a pour for `kind` should fly to (the ghost seat's own point is used for a musician). */
  point(kind: BuyKind): { x: number; y: number } | null {
    if (kind === 'blaster') return this._rig.point;
    if (kind === 'helper' && this._bubble.visible) return this._bubble.point;
    return null;
  }

  /** A purchase of `kind` was made. */
  pop(kind: BuyKind): void {
    if (kind === 'blaster') this._rig.pop();
    if (kind === 'helper') this._bubble.pop();
  }

  /** Takes it all away. */
  destroy(): void {
    this._readout.destroy();
    this._rig.destroy();
    this._bubble.destroy();
  }
}
