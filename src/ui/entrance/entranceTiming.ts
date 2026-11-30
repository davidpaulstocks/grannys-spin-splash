/**
 * The clock and the moves of a granny's entrance (pure, no Phaser): when each beat starts, how she
 * rises into the spotlight, how the silhouette lifts, and the spin from her back to her front (a
 * horizontal squash to nothing and out again, the picture swapped at the turn). GrannyEntrance.ts
 * plays what these functions say.
 */

import type { GrannyPose } from '../../entities/granny/granny.types';

/** When each beat of the entrance starts, in ms from the moment it opens. */
export const ENTRANCE_CUES = {
  /** The dark screen is up and the spotlight opens on the floor; the drum roll starts (one recorded roll). */
  spotlightAt: 150,
  /** She steps up into the light, seen from behind, a silhouette. */
  stepInAt: 500,
  /** The light finds her: the silhouette lifts. */
  lightAt: 1150,
  /** She throws her arms out. */
  armsAt: 1900,
  /** She spins round to face the player. */
  spinAt: 2250,
  /** Her name slams in. */
  nameAt: 2850,
  /** Her talent, in one line. */
  talentAt: 3350,
  /** LET'S GO! and Later. */
  buttonsAt: 3800,
} as const;

export const STEP_IN_MS = 600;
export const LIGHT_MS = 450;
/** Each half of the spin: squash to nothing, then out again. */
export const SPIN_HALF_MS = 150;
/** After the turn she lands with a bounce that settles over this long. */
export const LAND_MS = 320;
/** How far below her mark she starts, as a share of her height. */
export const STEP_IN_DROP = 0.45;
/** The landing overshoots her size by this share before it settles. */
export const LAND_OVERSHOOT = 0.12;
/** 0 to 1 through a span that starts at `from` and lasts `length`. */
function progress(elapsedMs: number, from: number, length: number): number {
  return Math.min(1, Math.max(0, (elapsedMs - from) / length));
}

/** Slows to a stop: for the step into the light. */
function easeOut(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

/** How she is drawn at `elapsedMs`. */
export interface EntrancePose {
  /** Which of her three pictures shows. */
  readonly pose: GrannyPose;
  /** Horizontal scale as a share of her full width (0 at the middle of the spin). */
  readonly scaleX: number;
  /** Overall size as a share of her full size (above 1 during the landing bounce). */
  readonly size: number;
  /** How far below her mark she stands, as a share of her height (0 once she has stepped in). */
  readonly drop: number;
  /** 0 = not there yet, 1 = fully there. */
  readonly alpha: number;
  /** 1 = a dark silhouette, 0 = fully lit. */
  readonly shade: number;
}

/** Everything about how she stands at `elapsedMs`, from the dark screen to facing the player. */
export function entrancePose(elapsedMs: number): EntrancePose {
  const c = ENTRANCE_CUES;
  const stepped = easeOut(progress(elapsedMs, c.stepInAt, STEP_IN_MS));
  const drop = STEP_IN_DROP * (1 - stepped);
  const alpha = progress(elapsedMs, c.stepInAt, STEP_IN_MS * 0.5);
  const shade = 1 - progress(elapsedMs, c.lightAt, LIGHT_MS);
  if (elapsedMs < c.armsAt) return { pose: 'back', scaleX: 1, size: 1, drop, alpha, shade };
  if (elapsedMs < c.spinAt) {
    return { pose: 'back_firing', scaleX: 1, size: 1, drop: 0, alpha: 1, shade: 0 };
  }
  const closing = progress(elapsedMs, c.spinAt, SPIN_HALF_MS);
  if (closing < 1) {
    return { pose: 'back_firing', scaleX: 1 - closing, size: 1, drop: 0, alpha: 1, shade: 0 };
  }
  const opening = progress(elapsedMs, c.spinAt + SPIN_HALF_MS, SPIN_HALF_MS);
  const landing = progress(elapsedMs, c.spinAt + SPIN_HALF_MS, LAND_MS);
  // One hump: up to the overshoot and back, done by the end of the landing.
  const size = 1 + LAND_OVERSHOOT * Math.sin(Math.PI * landing);
  return { pose: 'front', scaleX: opening, size, drop: 0, alpha: 1, shade: 0 };
}

/** The moment she has turned to face the player: the flash, the rings and the confetti go off here. */
export const TURNED_AT = ENTRANCE_CUES.spinAt + SPIN_HALF_MS;

/** A tap skips to the buttons only once she has turned. */
export function canSkip(elapsedMs: number): boolean {
  return elapsedMs >= TURNED_AT + SPIN_HALF_MS;
}
