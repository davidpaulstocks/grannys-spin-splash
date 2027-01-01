/** Pure rules of the mouse player's first throw (unit-tested): when the hand is up, which creature it keeps, what a click looks like, when a free throw is due. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { featureOn } from '../../../systems/featureSwitch';
import {
  ASSIST_PARAM,
  ASSIST_SHOTS_ON,
  DESKFIRST,
  DESKFIRST_ON,
  DESKFIRST_PARAM,
  DESKFIRST_PLACE,
  DESK_CLICK,
} from './deskfirst.data';

/** Whether this world gets it: a first-ever player's Garden, with the mouse's scheme. */
export function deskfirstWanted(
  placeId: string,
  firstEver: boolean,
  variant: string | undefined,
  on: boolean = featureOn(DESKFIRST_PARAM, DESKFIRST_ON),
): boolean {
  return on && firstEver && placeId === DESKFIRST_PLACE && variant === 'point';
}

/** Whether the free throws are on: the constant, or the test link that tries them. */
export function assistOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return ASSIST_SHOTS_ON || (links && new URLSearchParams(search).get(ASSIST_PARAM) === '1');
}

export interface DeskClock {
  /** Ms of play so far, the player's own throws, and when the last one was (ms of play). */
  readonly playMs: number;
  readonly ownShots: number;
  readonly lastShotMs: number;
}

/** Whether the clicking hand is due: from the start until the first throw, then after a pause inside the first minute. */
export function handDue(c: DeskClock): boolean {
  if (c.ownShots === 0) return c.playMs >= DESKFIRST.firstMs;
  return c.playMs < DESKFIRST.windowMs && c.playMs - c.lastShotMs >= DESKFIRST.idleMs;
}

/** Whether all of it is over for good: the player has thrown and the first minute has gone. */
export const deskOver = (c: DeskClock): boolean => c.ownShots > 0 && c.playMs >= DESKFIRST.windowMs;

/** Whether a free throw is due, `done` of them made: never after a throw of the player's own. */
export function assistDue(c: DeskClock, done: number): boolean {
  const at = DESKFIRST.assistAtMs[done];
  return at !== undefined && c.ownShots === 0 && c.playMs >= at;
}

export interface DeskSpot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** The one creature to point at: the one already pointed at while it is inside `box`, else the one nearest `from`. */
export function keepSpot(
  spots: readonly DeskSpot[],
  kept: number | null,
  from: { readonly x: number; readonly y: number },
  box: Box,
): DeskSpot | null {
  const inside = spots.filter(
    (s) => s.x >= box.left && s.x <= box.right && s.y >= box.top && s.y <= box.bottom,
  );
  const same = inside.find((s) => s.id === kept);
  if (same) return same;
  const gap = (s: DeskSpot): number => Math.hypot(s.x - from.x, s.y - from.y);
  return inside.reduce<DeskSpot | null>((a, s) => (a && gap(a) <= gap(s) ? a : s), null);
}

export interface ClickFrame {
  readonly alpha: number;
  /** How far the fingertip is off the creature, px. */
  readonly lift: number;
  readonly down: boolean;
  /** The mimed drop's way from the launcher (0 to 1), or -1. */
  readonly drop: number;
  /** The ring's answer as the drop lands, 1 fading to 0. */
  readonly answer: number;
}

/** The hand's picture `ms` after it came up: it clicks over and over without ever leaving. */
export function clickFrame(ms: number): ClickFrame {
  const C = DESK_CLICK;
  const t = ms % C.cycleMs;
  const down = t >= C.downAtMs && t < C.upAtMs;
  const to = Math.max(0, C.downAtMs - t) / C.downAtMs;
  const off = Math.min(1, Math.max(0, t - C.upAtMs) / (C.cycleMs - C.upAtMs));
  const landed = t - C.landAtMs;
  return {
    alpha: Math.min(1, ms / C.fadeInMs),
    lift: down ? 0 : C.liftPx * (t < C.downAtMs ? to : off),
    down,
    drop: t >= C.upAtMs && t < C.landAtMs ? (t - C.upAtMs) / (C.landAtMs - C.upAtMs) : -1,
    answer: landed >= 0 && landed < C.answerMs ? 1 - landed / C.answerMs : 0,
  };
}
