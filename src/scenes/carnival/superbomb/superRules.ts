/** The charge blast as pure rules (no Phaser, unit-tested): the switch, the charge from the time a full pull is held, and the cooldown after a super throw. */

import { featureOn } from '../../../systems/featureSwitch';
import { SUPER, CHARGEBLAST_GARDEN_ON, CHARGEBLAST_PARAM } from './superbomb.data';

export const superOn = (): boolean => featureOn(CHARGEBLAST_PARAM, CHARGEBLAST_GARDEN_ON);

export interface SuperState {
  /** 0 to 1: how much of the hold is done. */
  readonly share: number;
  /** How long the pull has been off full, ms (a short dip is forgiven). */
  readonly lostMs: number;
  /** The clock time before which nothing charges. */
  readonly coolUntil: number;
}

export const FRESH_SUPER: SuperState = { share: 0, lostMs: 0, coolUntil: 0 };

/** One frame: a pull `ready` (at full) fills the charge; a pull off full for over `graceMs`, or no pull, empties it. */
export function stepSuper(s: SuperState, ready: boolean, dtMs: number, nowMs: number): SuperState {
  const dt = Math.max(0, dtMs);
  if (nowMs < s.coolUntil) return { ...s, share: 0, lostMs: 0 };
  if (ready) return { ...s, share: Math.min(1, s.share + dt / SUPER.holdMs), lostMs: 0 };
  const lost = s.lostMs + dt;
  return lost > SUPER.graceMs ? { ...s, share: 0, lostMs: lost } : { ...s, lostMs: lost };
}

export const isCharged = (s: SuperState): boolean => s.share >= 1;

/** A super throw has been made at `nowMs`: empty, and cooling. */
export const afterSuper = (nowMs: number): SuperState => ({
  share: 0,
  lostMs: 0,
  coolUntil: nowMs + SUPER.cooldownMs,
});

/** The hit pay's extra while a super bomb is in the air or just down. */
export const superPayMul = (inFlight: boolean, sinceLandMs: number): number =>
  inFlight || sinceLandMs <= SUPER.payTailMs ? SUPER.payMul : 1;

/** The charge ring's frame (0 empty to `ringSteps`), from the share. */
export const ringFrame = (share: number): number =>
  Math.max(0, Math.min(SUPER.ringSteps, Math.round(share * SUPER.ringSteps)));
