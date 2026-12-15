/**
 * What a show pays a middling player (pure, so the blasters' prices can be set from it and
 * unit-tested against it). The owner, 2026-12-08: one attempt at a place, win or lose, should pay
 * about one of that place's blasters, so a new blaster is a regular treat. The middling player
 * keeps two thirds of the band at full speed, holds the groove at MIDDLING_GROOVE and wins the
 * acts at the pace `usedSeconds` says (measured with the dev driver, docs/REWARD_LOOP.md).
 */

import { SpinnerState } from '../../entities/spinner/spinner.types';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { GUN_LADDER } from '../../entities/gun/gun.data';
import { blasterFill } from '../../systems/blasterNeed';
import { bowBonus } from '../game/bigFinishRules';
import { PAY_TICK_MS } from '../game/GigScore';
import { PAY_SCALE } from './payScale';
import { padlockBonus } from './climax/climaxRules';
import { rampAt } from './journeyRamp';
import { SHOW_TIME_S, timeBonus } from './showClock';
import {
  ACT_COUNT,
  FRENZY_PAY_MODEL_MS,
  FULL_TICK_PAY,
  actBonus,
  actSizes,
  fullBand,
} from './showRules';

/** The groove a middling player holds, and the share of the band at full speed (the rest are halfway). */
export const MIDDLING_GROOVE = 2;
export const MIDDLING_FULL_SHARE = 2 / 3;
/** A musician that is playing but not at full speed pays this much on a tick (a medium one). */
const HALF_TICK_PAY = 2;
/** Measured: the seconds a middling player needs, times the star's fill, to win all three acts (measured across seven places: 36 to 39.5, the Garden 14.9 s at fill 2.5). */
export const NEED_SECONDS_TIMES_FILL = 38.3;
/** In the Frenzy a tap pays this many full ticks, four taps a second. */
const FRENZY_TAPS_PER_S = 4;
const FRENZY_TAP_TICKS = 2;
const MS = 1000;

/** The coins a musician pays a middling player on one pay tick, before the groove and the boost. */
export function middlingTickPay(): number {
  return MIDDLING_FULL_SHARE * FULL_TICK_PAY + (1 - MIDDLING_FULL_SHARE) * HALF_TICK_PAY;
}

/** The seconds of the 30 a middling player needs to win all three acts at the place, at fill scale `scale`. */
export function usedSeconds(placeIndex: number, scale: number): number {
  return NEED_SECONDS_TIMES_FILL / (rampAt(placeIndex, MAP_PLACES.length).fill * scale);
}

/** What a show pays, split: what the acts pay while they are played, and what only a win pays. */
export interface AttemptPay {
  readonly played: number;
  readonly winOnly: number;
  readonly won: boolean;
}

/**
 * One attempt at the place at `placeIndex` by a player whose best blaster is rung `ownedIndex`
 * (its coin boost pays). The acts take a third of the time each, scaled by the blaster; if their
 * total is over SHOW_TIME_S the clock cuts the last act short and nothing is won. `scaleOverride`
 * plays the attempt at another fill scale (a strong player who wins at 0.85 is paid as a win at 1).
 */
export function attemptPay(
  placeIndex: number,
  ownedIndex: number,
  scaleOverride?: number,
): AttemptPay {
  const place = MAP_PLACES[placeIndex];
  const world = WORLD_DEFS.find((w) => w.id === place?.id);
  const boost = (GUN_LADDER[ownedIndex]?.coinBoost ?? 1) * PAY_SCALE;
  if (!world) return { played: 0, winOnly: 0, won: false };
  const ramp = rampAt(placeIndex, MAP_PLACES.length);
  const band = Math.min(fullBand(world), ramp.bandCap);
  const sizes = actSizes(band);
  const scale = scaleOverride ?? blasterFill(ownedIndex, placeIndex);
  const need = usedSeconds(placeIndex, scale);
  const per = need / ACT_COUNT;
  let clock = SHOW_TIME_S;
  let played = 0;
  let won = true;
  sizes.forEach((size) => {
    const seconds = Math.min(per, Math.max(0, clock));
    clock -= seconds;
    const ticks = (seconds * MS) / PAY_TICK_MS;
    played += ticks * size * middlingTickPay() * MIDDLING_GROOVE * boost;
    if (seconds < per - 1e-9) {
      won = false;
      return;
    }
    played += actBonus(size, FULL_TICK_PAY, MIDDLING_GROOVE, boost);
    played += padlockBonus(band, boost);
  });
  let winOnly = 0;
  if (won) {
    winOnly += timeBonus(clock * MS, band, FULL_TICK_PAY, boost);
    winOnly +=
      (FRENZY_PAY_MODEL_MS / PAY_TICK_MS) * band * FULL_TICK_PAY * MIDDLING_GROOVE * boost * 2;
    winOnly +=
      (FRENZY_PAY_MODEL_MS / MS) *
      FRENZY_TAPS_PER_S *
      FULL_TICK_PAY *
      FRENZY_TAP_TICKS *
      MIDDLING_GROOVE *
      boost;
    winOnly += band * bowBonus(SpinnerState.FULL, MIDDLING_GROOVE, boost, false);
  }
  return { played: Math.round(played), winOnly: Math.round(winOnly), won };
}

/** What one attempt pays in all. */
export function attemptTotal(placeIndex: number, ownedIndex: number): number {
  const pay = attemptPay(placeIndex, ownedIndex);
  return pay.played + pay.winOnly;
}
