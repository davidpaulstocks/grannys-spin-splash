/** Where the bar's end pictures stand, and the bar's one goal (pure, unit-tested). */

import { fullMark } from '../barfull/barfullRules';
import { GOALBAR } from './goalbar.data';
import { BAR_END } from './barEnd.data';
import type { Segment } from './goalbarRules';

export interface EndSpots {
  readonly villain: { x: number; y: number; d: number };
  readonly friend: { x: number; y: number; d: number };
  readonly blaster: { x: number; y: number; w: number };
  /** The width the pictures take off the bar's right end. */
  readonly w: number;
}

/** The pictures' places when they may reach `right` on the row at `y`, the face `d` across. */
export function endSpots(right: number, y: number, d: number): EndSpots {
  const bw = d * BAR_END.blasterW;
  const x = right - bw - d / 2;
  return {
    villain: { x, y, d },
    friend: { x, y: y + d * BAR_END.friendDy, d: d * BAR_END.friendD },
    blaster: { x: right - bw / 2, y, w: bw },
    w: bw + d + BAR_END.gapPx,
  };
}

/** The bar with no padlocks on it: one count from the world's first splash to the last wave's clear. */
export function wholeSegment(progress: number, round: number): Segment {
  const full = fullMark(round);
  const goal = Math.max(1, Math.round(full));
  const share = Math.max(0, Math.min(1, progress / Math.max(1e-6, full)));
  const hits = Math.min(goal, Math.floor(share * goal));
  // Short of full until it is: the villain comes when it is.
  return { broken: 0, hits, goal, fill: share >= 1 ? 1 : Math.min(share, 1 - GOALBAR.shortOfFull) };
}
