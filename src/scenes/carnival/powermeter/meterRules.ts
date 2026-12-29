/** The power meter as pure rules (no Phaser, unit-tested): the switch, the bar's fill from the pull, its three row ticks, the sweet spot and the snap on release. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { unit } from '../depthfire/depthFireRules';
import { METER, POWERMETER_ON, POWERMETER_PARAM } from './powermeter.data';

export function powerMeterOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = POWERMETER_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(POWERMETER_PARAM) === '0');
}

/** How full the bar is for a landing at depth `u`: the depth the landing mark is drawn at, whole (0 at the play line, 1 on the back line). */
export const fillShare = (u: number): number => unit(u);

/**
 * The depths of the three row ticks (near, middle, far), the top of each third of the creatures' lanes,
 * so each tick stands where a row of creatures ends. `depthOf` turns a screen height into a depth. Never
 * closer together than `minGap`, never under it from the bar's foot, the last always at 1.
 */
export function rowTicks(
  laneTop: number,
  laneBottom: number,
  depthOf: (y: number) => number,
): [number, number, number] {
  const third = (laneBottom - laneTop) / 3;
  const raw = [1, 2].map((i) => depthOf(laneBottom - third * i));
  const first = Math.max(METER.minGap, Math.min(raw[0] ?? 0, 1 - 2 * METER.minGap));
  const second = Math.max(first + METER.minGap, Math.min(raw[1] ?? 0, 1 - METER.minGap));
  return [first, second, 1];
}

/** The sweet spot for a bar at `level`: the depth of the live creature nearest to it, and whether the level is within reach of it. Null when no creature is out. */
export function sweetSpot(
  depths: readonly number[],
  level: number,
): { u: number; lit: boolean } | null {
  let best: number | null = null;
  for (const d of depths) {
    if (best === null || Math.abs(d - level) < Math.abs(best - level)) best = d;
  }
  if (best === null) return null;
  const u = unit(best);
  return { u, lit: Math.abs(u - level) <= METER.sweetHalf };
}

/** The level shown next: it follows a rising pull exactly (no lag) and snaps down fast on a release. */
export function levelStep(shown: number, target: number, dtMs: number): number {
  if (target >= shown) return target;
  return Math.max(target, shown - Math.max(0, dtMs) / METER.snapMs);
}

/** The meter's opacity share after `dtMs` more, rising while pulling and falling when not. */
export function meterFade(share: number, pulling: boolean, dtMs: number): number {
  const rate = pulling ? 1 / METER.fadeInMs : -1 / METER.fadeOutMs;
  return unit(share + rate * Math.max(0, dtMs));
}

/** The side of the screen the bar stands: the right, unless the press began well right of the middle (then the left), so the hand never covers it and it never flips on a small shift. */
export const sideAway = (anchorX: number, centreX: number): -1 | 1 =>
  anchorX > centreX + METER.sideDeadPx ? -1 : 1;

/** The bar's centre x: `beside` px to `side` of the muzzle, pulled in to keep `edge` px (and half the bar) clear of the screen's sides. */
export function barX(
  muzzleX: number,
  side: -1 | 1,
  left: number,
  right: number,
  width: number = METER.widthPx,
): number {
  const x = muzzleX + side * METER.beside;
  return Math.max(left + METER.edgePx + width / 2, Math.min(right - METER.edgePx - width / 2, x));
}

/** The gold flash after the bar fills: 1 at the moment it fills, 0 after `flashMs`. */
export const flashAt = (sinceMs: number): number => unit(1 - sinceMs / METER.flashMs);

/** The beat of the full bar's scale at `ms`. */
export const readyBeatAt = (ms: number): number =>
  1 + METER.readyBeat * Math.sin((Math.PI * 2 * ms) / METER.readyBeatMs);
