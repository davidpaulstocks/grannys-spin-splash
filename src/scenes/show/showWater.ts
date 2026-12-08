/**
 * What happens to the water bar when an act is won in time: the water left pours out of the bar as
 * coins (one pay tick of the act's full band per whole second left, flying to the coin counter),
 * the bar empties, and, unless this was the last act, pours back in full with a splash as the next
 * act begins.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { timeBonus, waterShare } from './showClock';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** The water pours out of the bar when an act is won, and pours back in as the next act begins, ms. */
const POUR_MS = 500;
const REFILL_MS = 600;
/** Where along the water the coins pour from, as shares of its length. */
const POUR_POINTS: readonly number[] = [0.2, 0.4, 0.6, 0.8, 1];

/** Pours the water left into coins and the bar out and back in; `fullPay` is one full-speed instrument's pay on a tick. */
export function pourWater(
  scene: Phaser.Scene,
  kit: ShowKit,
  state: ShowState,
  band: readonly Spinner[],
  gun: GunDef,
  fullPay: number,
  lastAct: boolean,
): void {
  const left = state.timeLeftMs;
  if (!Number.isFinite(left)) return;
  const share = waterShare(left, state.limitMs);
  const coins = timeBonus(left, band.length, fullPay, gun.coinBoost);
  if (coins > 0) {
    kit.pay.payBurst(
      POUR_POINTS.map((f) => kit.hud.waterPoint(share * f)),
      coins,
    );
  }
  kit.hud.slideTo(share, 0, POUR_MS, true);
  if (lastAct) return;
  scene.time.delayedCall(POUR_MS, () => {
    if (state.leaving || state.phase !== 'wave') return;
    kit.hud.slideTo(0, 1, REFILL_MS, true);
    kit.hud.splash();
  });
}

/** Nothing fires and no water keeps flying: the sound, Granny's arms, the cursor, the drops and the jet are put away. */
export function quietShowWater(scene: Phaser.Scene, kit: ShowKit, gun: GunDef): void {
  waterSound.setFiring(false);
  kit.granny.setFiring(false);
  kit.fire.showCursor();
  for (const drop of kit.pool.getChildren()) kit.pool.killAndHide(drop);
  kit.jet.update(scene.time.now, kit.gunSprite.getNozzleWorldPosition(), false, gun);
}
