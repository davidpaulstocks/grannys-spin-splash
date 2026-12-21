/** leader/'s pure rules (lane 5, unit-tested): where the cage stands, who may soak it, how colour follows the water. */

import type { Point, Rect } from '../restore.types';
import { CAGE_ASPECT } from '../../show/cageRules';
import type { LeaderSpot } from '../../show/leaderRules';
import {
  BEAT_FALLBACK_MS,
  COLOUR_STEP,
  LEADER_CAGE,
  LEAP_LAND_OFFSET,
  PADLOCK_BEAT,
  SNIFFLE,
} from './leader.data';

/** The screen's shape as the rules need it. */
export interface ArcView {
  readonly centreX: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

/** Where the cage and its leader stand: on the ground line, left of centre; the creature's picture is cage-fitted by `ShowLeader`. */
export function arcSpot(v: ArcView): LeaderSpot {
  const height = LEADER_CAGE.height;
  const gap = v.portrait ? LEADER_CAGE.groundGapUpright : LEADER_CAGE.groundGap;
  const offset = v.portrait ? LEADER_CAGE.offsetXUpright : LEADER_CAGE.offsetX;
  return {
    x: v.centreX - offset,
    footY: v.bottom - gap,
    height,
    cageWidth: height * CAGE_ASPECT,
    cageHeight: height,
  };
}

/** The cage's box on screen. */
export function cageBoxOf(spot: LeaderSpot): Rect {
  return {
    x: spot.x - spot.cageWidth / 2,
    y: spot.footY - spot.cageHeight,
    width: spot.cageWidth,
    height: spot.cageHeight,
  };
}

/** Where the blaster's stand stands: beside the cage, on the same ground line. */
export function standPointOf(spot: LeaderSpot): Point {
  return { x: spot.x + spot.cageWidth / 2 + LEADER_CAGE.standGap, y: spot.footY };
}

/** The box widened about its middle by `reach` (1.15: water that near counts). */
export function soakZone(box: Rect, reach: number): Rect {
  const w = box.width * reach;
  const h = box.height * reach;
  return { x: box.x + (box.width - w) / 2, y: box.y + (box.height - h) / 2, width: w, height: h };
}

/** True when `p` is inside `box`. */
export function inside(box: Rect, p: Point): boolean {
  return p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;
}

/** The leader's soak after `seconds` more water (0 to 1; `needed` seconds fill it). */
export function nextSoak(soak: number, seconds: number, needed: number): number {
  return Math.min(1, Math.max(0, soak + Math.max(0, seconds) / Math.max(0.001, needed)));
}

/**
 * The acts' worth of colour the leader shows (0 to 3, ShowLeader's scale): one a padlock, then the
 * last stretch follows the water, rounded down to `COLOUR_STEP` so the fade is not retargeted every frame.
 */
export function colourActs(padlocks: number, soak: number): number {
  const p = Math.max(0, Math.min(3, Math.floor(padlocks)));
  if (p < 3) return p;
  const stepped = Math.floor(Math.max(0, Math.min(1, soak)) / COLOUR_STEP + 1e-9) * COLOUR_STEP;
  return 2 + stepped;
}

/** True once soak has crossed into a new step of colour (the wobble's cue). */
export function crossedStep(before: number, after: number): boolean {
  return Math.floor(after / COLOUR_STEP + 1e-9) > Math.floor(before / COLOUR_STEP + 1e-9);
}

/** The third padlock is the big one. */
export function isBigPadlock(index: number): boolean {
  return index === PADLOCK_BEAT.bigIndex;
}

/** Where a padlock's spark starts: the musician who just came back, else above the cage. */
export function sparkOrigin(from: Point | null, spot: LeaderSpot): Point {
  return from ?? { x: spot.x, y: spot.footY - spot.cageHeight - PADLOCK_BEAT.fallbackLift };
}

/** Where the leader lands after its leap: on the ground line, left of the screen's middle. */
export function landingPoint(v: ArcView, spot: LeaderSpot): Point {
  const offset = v.portrait ? LEAP_LAND_OFFSET.upright : LEAP_LAND_OFFSET.sideways;
  return { x: v.centreX - offset, y: spot.footY };
}

/** The beat's phase (0 to 1): the music's when it is running (`heard` above 0), else a steady fallback from the scene's time. */
export function beatPhaseOf(heard: number, timeMs: number): number {
  if (heard > 0) return heard;
  return (((timeMs % BEAT_FALLBACK_MS) + BEAT_FALLBACK_MS) % BEAT_FALLBACK_MS) / BEAT_FALLBACK_MS;
}

/** Where the leader's tear starts. */
export function tearStart(spot: LeaderSpot): Point {
  return {
    x: spot.x + spot.cageWidth * SNIFFLE.sideShare,
    y: spot.footY - spot.cageHeight * SNIFFLE.headShare,
  };
}

/** Only a locked cage is rattled by water that lands on it, and not twice within `gapMs`. */
export function shouldRattleLocked(
  leader: 'caged' | 'open' | 'soaking' | 'back',
  nowMs: number,
  lastMs: number,
  gapMs: number,
): boolean {
  return leader === 'caged' && nowMs - lastMs >= gapMs;
}
