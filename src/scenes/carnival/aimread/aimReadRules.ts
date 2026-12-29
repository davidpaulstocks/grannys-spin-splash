/** The aim read as pure rules (unit-tested): the switch, how a pull climbs toward a flying creature, the air ring and the drop-line. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { SKY_FROM } from '../depthfire/depthfire.data';
import { scaleAt, unit } from '../depthfire/depthFireRules';
import { AIMREAD, AIMREAD_ON, AIMREAD_PARAM } from './aimread.data';

export function aimReadOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = AIMREAD_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(AIMREAD_PARAM) === '0');
}

/**
 * How far a pull of depth `u` throws toward a creature `sky` px away that is past the back line `far`.
 * Off: the old rule (the lawn's depth, then a jump to the creature from SKY_FROM). On: the aim point
 * climbs the line to it smoothly and is on it from SKY_FROM, so what the ring shows is what the pull does.
 */
export function skyRange(
  near: number,
  far: number,
  sky: number,
  u: number,
  on = aimReadOn(),
): number {
  if (!on) return u >= SKY_FROM ? sky : near + (far - near) * u;
  return near + (sky - near) * unit(u / SKY_FROM);
}

/** The air ring's half width: the splash's, never under the floor, drawn smaller far away. */
export const ringHalf = (splash: number, u: number): number =>
  Math.max(AIMREAD.minPx, splash * 0.5) * scaleAt(u);

/** The lawn mark's size share: a shadow when the aim read is on. */
export const shadowShare = (on = aimReadOn()): number => (on ? AIMREAD.shadowScale : 1);

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Dots from the ring's foot down to the shadow's top at `x`, or none when they are too close to need a line. */
export function dropDots(
  airY: number,
  ringR: number,
  groundY: number,
  x: number,
  shadowR: number,
): Pt[] {
  const from = airY + ringR;
  const to = groundY - shadowR;
  if (to - from < AIMREAD.minGapPx) return [];
  const n = Math.min(AIMREAD.dotMax, Math.floor((to - from) / AIMREAD.dotGapPx) + 1);
  return Array.from({ length: n }, (_, i) => ({
    x,
    y: from + (n === 1 ? 0 : ((to - from) * i) / (n - 1)),
  }));
}
