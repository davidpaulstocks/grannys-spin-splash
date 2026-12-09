/**
 * The Shop's gun purchases: works out what the gun card shows for the
 * selected gun, and carries out its BUY / UPGRADE button. Buying a gun spends
 * the coins, equips it and plays the gun reveal; upgrading spends, pops the
 * new pip and sparkles; short of coins it says how many more are needed. The
 * scene owns the screen; this owns the transaction.
 */

import { equippedGun, revealIfOwned } from '../../ui/gunPurchase';
import { getGunAfterAd } from '../../ui/gunTrial';
import type Phaser from 'phaser';

import { GAME_WIDTH } from '../../config';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { formatCount } from '../../systems/Rewards';
import type { UnlockManager } from '../../systems/UnlockManager';
import type { GunCardState } from '../../ui/gunCardState.types';
import { pourCoins } from '../../ui/CoinPour';
import { buyGunWithReveal } from '../../ui/gunPurchase';
import { showToast } from '../../ui/Toast';
import { gunCardState } from './gunCardState';
import { decideBuy } from '../../systems/buyDecision';
import { isPurchaseLocked } from '../../systems/purchaseLock';
import { saveManager } from '../../systems/SaveManager';
import { showLockedReason } from '../../ui/LockedReason';

/** The pour's coins fly above the screen's pieces. */
const POUR_DEPTH = 600;

export interface GunShoppingConfig {
  readonly scene: Phaser.Scene;
  readonly unlocks: UnlockManager;
  /** The panel that shows the gun's state (the Guns screen's hero). */
  readonly card: { show(state: GunCardState): void };
  /** Where feedback toasts appear. */
  readonly toastY: number;
  /** Where the coin counter is, where the blaster's picture is, and how to set the counter's number: the pour of coins plays between them. */
  readonly pour?: {
    readonly from: { readonly x: number; readonly y: number };
    readonly to: { readonly x: number; readonly y: number };
    readonly setCounter: (value: number) => void;
  };
  /** Called after a purchase so the scene can refresh what it draws from the save (tiles, panel, coin pill). */
  readonly onChanged: () => void;
}

export class GunShopping {
  private _shownId = '';
  private _pouring = false;

  constructor(private readonly _config: GunShoppingConfig) {}

  /** The gun the card was last shown. */
  get shownId(): string {
    return this._shownId;
  }

  /** Redraws the card for gun `id`. */
  show(id: string): void {
    const def = GUN_DEFS.find((g) => g.id === id);
    if (!def) return;
    this._shownId = id;
    this._config.card.show(gunCardState(this._config.unlocks, def));
  }

  /** GET IT NOW: a rewarded video; if it is watched the blaster is the player's, and its reveal plays. */
  async getByAd(id: string): Promise<void> {
    const { scene, onChanged } = this._config;
    const previous = equippedGun();
    if (!(await getGunAfterAd(scene, id))) return;
    onChanged();
    this.show(id);
    revealIfOwned(scene, id, previous, () => {
      onChanged();
      this.show(id);
    });
  }

  /** The button was pressed: true when it went through, false (with a toast) when coins were short. */
  act(id: string): boolean {
    const def = GUN_DEFS.find((g) => g.id === id);
    if (!def) return false;
    const { scene, unlocks, toastY } = this._config;
    // An owned blaster has no action: upgrades were removed (2026-12-07).
    const decision = decideBuy({
      owned: unlocks.isGunUnlocked(id),
      isNext: unlocks.nextGunId() === id,
      locked: isPurchaseLocked(saveManager.load()),
      vault: unlocks.getVault(),
      price: def.cost,
    });
    if (decision === 'owned') return false;
    if (decision === 'short') {
      const short = formatCount(def.cost - unlocks.getVault());
      showToast(scene, GAME_WIDTH / 2, toastY, `${short} more coins needed`);
      return false;
    }
    if (decision === 'waits') {
      // No pour, no balance change: only a padlock and a play mark ("after the next show").
      showLockedReason(scene, GAME_WIDTH / 2, toastY);
      return false;
    }
    const buy = (): boolean => {
      const bought = buyGunWithReveal(scene, id, () => {
        this._config.onChanged();
        this.show(id);
      });
      this._config.onChanged();
      this.show(id);
      return bought;
    };
    const pour = this._config.pour;
    if (!pour) return buy();
    // The spend moment: coins pour from the counter into the blaster, then the reveal film.
    if (this._pouring) return false;
    this._pouring = true;
    pourCoins({
      scene,
      from: pour.from,
      to: pour.to,
      have: unlocks.getVault(),
      price: def.cost,
      setCounter: pour.setCounter,
      depth: POUR_DEPTH,
      onDone: () => {
        this._pouring = false;
        buy();
      },
    });
    return true;
  }
}

/** Builds the shopping for a screen whose panel is wired to it afterwards (the panel's buttons call `act` and `blast`). */
export function createGunShopping(config: GunShoppingConfig): GunShopping {
  return new GunShopping(config);
}
