/** When the curtain over a change of world may part (pure, unit-tested). */

import { CURTAIN } from './stageCurtain.data';

export interface CurtainRead {
  /** Ms since the scene changed under it. */
  readonly ageMs: number;
  /** The old scene's stage has been seen to go. */
  readonly sawGone: boolean;
  /** How far the new stage is in (1: nothing painted shows). */
  readonly share: number;
  /** The place's first bodies stand on it. */
  readonly bodies: boolean;
  /** The next world is still to have a stage (a device that has just given the 3D up gets the painting). */
  readonly stage: boolean;
}

/** Whether what is behind it is fit to be seen. */
export function curtainReady(r: CurtainRead): boolean {
  if (r.ageMs >= CURTAIN.capMs) return true;
  if (r.ageMs < CURTAIN.minMs) return false;
  if (!r.stage) return true;
  if (!r.sawGone || r.share < CURTAIN.shownShare) return false;
  return r.bodies || r.ageMs >= CURTAIN.bodiesMs;
}

/** How long the halves take to meet over a flight of `flightMs`. */
export const closeMs = (flightMs: number): number =>
  Math.round(
    Math.min(CURTAIN.closeMaxMs, Math.max(CURTAIN.closeMinMs, flightMs * CURTAIN.closeShare)),
  );

/** Counts the calm frames in a row: true once the page is steady enough to part it smoothly. */
export function newCalm(): (frameMs: number, readyMs: number) => boolean {
  let run = 0;
  return (frameMs, readyMs) => {
    run = frameMs <= CURTAIN.calmMs ? run + 1 : 0;
    return run >= CURTAIN.calmFrames || readyMs >= CURTAIN.calmCapMs;
  };
}
