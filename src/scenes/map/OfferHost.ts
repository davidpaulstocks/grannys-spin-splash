/**
 * Keeps the map's BUY offer (`MapOffer`): decides whether one should stand (the bank can pay for
 * the next blaster, the player has not put it away on this visit and nothing is happening),
 * builds it over the BLASTER card with the selected place's need echoed, and carries a purchase
 * through: the map holds still, the coins pour, the reveal plays, then the map starts again so
 * its cards show the new blaster (and the next offer, if that too can be afforded).
 */

import type Phaser from 'phaser';

import { nextReward } from '../../systems/Rewards';
import { saveManager } from '../../systems/SaveManager';
import { OFFER_BEAT_MS } from './MapOffer';
import { showBlasterPopup } from '../show/BlasterPopup';

/** What the host needs from the map. */
export interface OfferHostDeps {
  readonly scene: Phaser.Scene;
  /** The place the plate names now (for the echoed need), and whether the map is busy or being left. */
  readonly selected: () => string | null;
  readonly calm: () => boolean;
  /** The coin pill's place and a way to set its number. */
  readonly bank: { readonly at: { x: number; y: number }; readonly set: (value: number) => void };
  /** The map holds still for a purchase. */
  readonly hold: () => void;
  /** The popup was put away without buying: the map moves again. */
  readonly release: () => void;
}

export class OfferHost {
  private _offer: { destroy(): void } | null = null;
  private _dismissed = false;

  constructor(private readonly _d: OfferHostDeps) {}

  /** Whether the bank can pay for the next blaster now. */
  static affordable(): boolean {
    return nextReward(saveManager.load())?.canAfford === true;
  }

  /** Puts an offer up only if none stands and one is due (a coin just gathered may have made the next blaster affordable). */
  ensure(): void {
    if (!this._offer) this.refresh();
  }

  /** Puts an offer up (after `delayMs`) if one is due, or takes a stale one down. */
  refresh(delayMs = 0): void {
    const { scene } = this._d;
    this._offer?.destroy();
    this._offer = null;
    if (delayMs > 0) {
      scene.time.delayedCall(delayMs, () => this.refresh());
      return;
    }
    const save = saveManager.load();
    const reward = nextReward(save);
    if (this._dismissed || !reward?.canAfford || !this._d.calm()) return;
    this._d.hold();
    this._offer = {
      destroy: () => {
        for (const o of made) if (o.active) o.destroy();
      },
    };
    const made = showBlasterPopup(scene, reward, (bought) => {
      this._offer = null;
      if (bought) scene.time.delayedCall(0, () => scene.scene.restart({ afterPurchase: true }));
      else {
        this._dismissed = true;
        this._d.release();
      }
    });
  }

  /** The beat before a follow-up offer rises. */
  static readonly BEAT_MS = OFFER_BEAT_MS;
}
