/** The hoop (pure): a ball counts when it falls down through the rim's opening. */

import { HOOP } from './fixture.data';

export interface HoopRim {
  /** Centre of the opening. */
  readonly x: number;
  readonly y: number;
}

/** True when a ball moving from (px, py) to (x, y) crossed the rim's height going down, inside the opening. */
export function fallsThrough(rim: HoopRim, px: number, py: number, x: number, y: number): boolean {
  if (!(py < rim.y && y >= rim.y)) return false;
  const t = (rim.y - py) / (y - py);
  const cx = px + (x - px) * t;
  return Math.abs(cx - rim.x) <= HOOP.rimHalfW - HOOP.slack;
}

/** The pay for the nth make of a flight: the first pays full, later ones a little more. */
export function makePay(makesInFlight: number): number {
  return HOOP.pay + Math.max(0, makesInFlight - 1) * 10;
}
