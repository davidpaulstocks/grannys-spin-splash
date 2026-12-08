/**
 * What the water bar holds when the show is won (the third star): the water left and its worth
 * (one pay tick of the band's full pay per whole second left), which the climax pours out as money
 * once (`climax/ClimaxMoney`); between acts the bar just holds still.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { PourPlan } from './climax/ClimaxMoney';
import { rampFor } from './journeyRamp';
import { clockFloorMs, showLimitMs, timeBonus, waterShare } from './showClock';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** The water left in the bar and what it is worth as the time bonus (one pay tick of the band's full pay per second left); null when there is no clock or no water. `fullPay` is one full-speed instrument's pay on a tick. */
export function pourPlan(
  state: ShowState,
  band: readonly Spinner[],
  gun: GunDef,
  fullPay: number,
): PourPlan | null {
  const left = state.timeLeftMs;
  if (!Number.isFinite(left) || left <= 0) return null;
  return {
    share: waterShare(left, state.limitMs),
    coins: timeBonus(left, band.length, fullPay, gun.coinBoost),
  };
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
