/**
 * The sequence's flash budget at work (no Phaser, unit-tested): whoever wants a full-screen flash, or a
 * change of the whole screen's brightness, asks here first, on the sequence's clock. One flash from the
 * killing blow to the next world; with reduced motion it is a soft warm tint instead.
 */

import { COLOUR } from '../../../../utils/colour';
import { FLASH } from '../reward.data';
import { brightnessAllowed, flashAllowed } from '../rewardRules';

export interface FlashLook {
  readonly alpha: number;
  readonly ms: number;
  readonly colour: number;
}

const FULL: FlashLook = { alpha: FLASH.maxAlpha, ms: FLASH.ms, colour: COLOUR.cloud };
/** The warm tint: as long as the plan says, and faint enough never to read as a flash. */
const REDUCED: FlashLook = { alpha: 0.25, ms: FLASH.reducedMs, colour: COLOUR.sunnyGold };

export class FlashGuard {
  private _shown = 0;
  private _changes: number[] = [];

  /** Asks for the full-screen flash at `atMs`: how to draw it, or null (it has been spent). */
  flash(atMs: number, reduced: boolean): FlashLook | null {
    if (!flashAllowed(this._shown) || !this.brighten(atMs)) return null;
    this._shown++;
    return reduced ? REDUCED : FULL;
  }

  /** Asks to change the whole screen's brightness at `atMs` (a wash, a dim, a wipe to a lighter card): true, and counted, when it may. */
  brighten(atMs: number): boolean {
    if (!brightnessAllowed(this._changes, atMs)) return false;
    this._changes.push(atMs);
    return true;
  }

  /** A new sequence (the killing blow, or a returning launch's reveal). */
  reset(): void {
    this._shown = 0;
    this._changes = [];
  }
}

/** The sequence's one guard. */
export const rewardFlash = new FlashGuard();
