/** Small rules of the Concert's scene (pure, unit-tested): when a full band sets off a Frenzy, and how big the room sounds. */

import {
  ARC_EMPTY,
  ARC_FULL,
  CONCERT_FRENZY_GAP_MS,
  CONCERT_FRENZY_MIN_BAND,
} from './concertPlay.data';

/** True when a full band of `seated` at `time` may set off a Splash Frenzy (the last began at `lastAt`). */
export function frenzyDue(seated: number, time: number, lastAt: number, active: boolean): boolean {
  if (active || seated < CONCERT_FRENZY_MIN_BAND) return false;
  return time - lastAt >= CONCERT_FRENZY_GAP_MS;
}

/** The score's arc (0 to 1) for `seated` musicians of `total`: the room opens as the band grows. */
export function roundArc(seated: number, total: number): number {
  const share = total <= 1 ? 1 : Math.min(1, Math.max(0, (seated - 1) / (total - 1)));
  return ARC_EMPTY + (ARC_FULL - ARC_EMPTY) * share;
}

/** Every seat's charge for the orchestra: the musicians on stage, then silence for the seats not yet bought. */
export function seatCharges(onStage: readonly number[], total: number): number[] {
  const charges = new Array<number>(Math.max(total, onStage.length)).fill(0);
  onStage.forEach((charge, seat) => (charges[seat] = charge));
  return charges;
}
