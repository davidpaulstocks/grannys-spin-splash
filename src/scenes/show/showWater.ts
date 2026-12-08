/**
 * What happens to the water bar when the show is won (the third star) with water left: the water
 * pours out of the bar as coins (one pay tick of the band's full pay per whole second left, flying
 * to the coin counter) and the bar empties. It happens once; between acts the bar just holds still.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { rampFor } from './journeyRamp';
import { clockFloorMs, showLimitMs, timeBonus, waterShare } from './showClock';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** The water pours out of the bar when the show is won, ms. */
const POUR_MS = 500;
/** Where along the water the coins pour from, as shares of its length. */
const POUR_POINTS: readonly number[] = [0.2, 0.4, 0.6, 0.8, 1];

/** Pours the water left into coins and the bar out; `fullPay` is one full-speed instrument's pay on a tick. */
export function pourWater(
  kit: ShowKit,
  state: ShowState,
  band: readonly Spinner[],
  gun: GunDef,
  fullPay: number,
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
}

/** Nothing fires and no water keeps flying: the sound, Granny's arms, the cursor, the drops and the jet are put away. */
export function quietShowWater(scene: Phaser.Scene, kit: ShowKit, gun: GunDef): void {
  waterSound.setFiring(false);
  kit.granny.setFiring(false);
  kit.fire.showCursor();
  for (const drop of kit.pool.getChildren()) kit.pool.killAndHide(drop);
  kit.jet.update(scene.time.now, kit.gunSprite.getNozzleWorldPosition(), false, gun);
}

/** The show clock is set for the whole show: the bar full, the place's time on it, running only while an act is played (none in the Grand Finale). */
export function startShowClock(state: ShowState, worldId: string): void {
  if (state.celebration) return;
  state.limitMs = showLimitMs(rampFor(worldId).fill, state.timeScale);
  state.timeLeftMs = state.limitMs;
  state.lastSecond = -1;
  setActFloor(state);
}

/** The first show's floor for the act being played: acts 1 and 2 never let the bar run out. */
export function setActFloor(state: ShowState): void {
  if (!state.celebration) state.floorMs = clockFloorMs(state.firstShow, state.act, state.limitMs);
}
