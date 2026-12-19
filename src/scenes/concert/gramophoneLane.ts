/**
 * Where the golden gramophone may drift (pure, unit-tested). It is a shot target, so its whole path
 * must lie where the aim can reach: no higher than half a row above the top row of instruments, and
 * only across the middle of the screen, clear of the caged bandleader, Poki's corner pill and the
 * pause button (owner, iPhone upright: "the gramophone is slightly too high for my gun to hit").
 */

import { concertHudLayout, type HudBox, type HudView } from './concertHudLayout';
import { concertLeaderSpotOn, pillBox } from './concertLeaderSpot';
import {
  GRAMOPHONE_BAND_GAP,
  GRAMOPHONE_BOB_PX,
  LANE_FADE_SHARE,
  LANE_KEEPOUT_GAP,
  LANE_SHARE,
  LANE_PAUSE_REACH,
} from './gramophone.data';

/** The top row of the wall: its centre height and an instrument's radius. */
export interface TopRow {
  readonly y: number;
  readonly r: number;
}

/** The left and right edges of the gramophone's centre path. */
export interface Lane {
  readonly left: number;
  readonly right: number;
}

/** The boxes the gramophone's pictures must stay out of on screen `v`: the pill, the cage, the pause button. */
export function keepOuts(v: HudView): HudBox[] {
  const spot = concertLeaderSpotOn(v);
  const cage: HudBox = {
    x: spot.x - spot.cageWidth / 2,
    y: spot.footY - spot.cageHeight,
    width: spot.cageWidth,
    height: spot.cageHeight,
  };
  const band = concertHudLayout(v).bandBottom;
  const pause: HudBox = {
    x: v.right - LANE_PAUSE_REACH,
    y: v.top,
    width: LANE_PAUSE_REACH,
    height: band - v.top + LANE_PAUSE_REACH / 2,
  };
  return [pillBox(v), cage, pause];
}

/** The height the gramophone floats at: under the HUD band, and never above the top row by more than half a row. */
export function laneY(bandBottom: number, pictureHeight: number, top: TopRow | null): number {
  const hud = bandBottom + GRAMOPHONE_BAND_GAP + GRAMOPHONE_BOB_PX + pictureHeight / 2;
  return top ? Math.max(hud, top.y - top.r) : hud;
}

/** The path's x edges: the middle share of the width, pushed in past any keep-out its picture would touch. */
export function laneEdges(v: HudView, size: number, y: number, bob: number): Lane {
  const w = v.right - v.left;
  let left = v.left + (w * (1 - LANE_SHARE)) / 2;
  let right = v.right - (w * (1 - LANE_SHARE)) / 2;
  const half = size / 2 + LANE_KEEPOUT_GAP;
  const mid = (v.left + v.right) / 2;
  for (const box of keepOuts(v)) {
    const hitsY = y + bob + half > box.y && y - bob - half < box.y + box.height;
    if (!hitsY) continue;
    if (box.x + box.width / 2 < mid) left = Math.max(left, box.x + box.width + half);
    else right = Math.min(right, box.x - half);
  }
  return { left, right: Math.max(left, right) };
}

/** Where it is across its lane: it enters at the right edge and leaves at the left, `t` 0 to 1. */
export function laneX(t: number, lane: Lane): number {
  const k = Math.min(1, Math.max(0, t));
  return lane.right - (lane.right - lane.left) * k;
}

/** It fades in over the first share of its float and out over the last, so it never pops at a lane edge. */
export function laneAlpha(t: number): number {
  const k = Math.min(1, Math.max(0, t));
  const edge = Math.min(k, 1 - k) / LANE_FADE_SHARE;
  return Math.min(1, edge);
}

/** The box the picture and its bob can touch anywhere on its path (for the keep-out test). */
export function laneBox(lane: Lane, y: number, size: number, bob: number): HudBox {
  return {
    x: lane.left - size / 2,
    y: y - bob - size / 2,
    width: lane.right - lane.left + size,
    height: bob * 2 + size,
  };
}
