/** The see-saw (pure): which end is down, what a shot on an end does, and the flung chick's flight. */

import { SEESAW } from './fixture.data';

/** 0 is the left end, 1 the right. The chick sits on the low end. */
export type End = 0 | 1;

export interface SeesawState {
  /** The end the chick sits on (the low one). */
  chickEnd: End;
  /** Seconds into the chick's flight, or -1 when it is sitting. */
  flight: number;
  flings: number;
  lastAt: number;
}

export function newSeesaw(): SeesawState {
  return { chickEnd: 0, flight: -1, flings: 0, lastAt: -Infinity };
}

/** A shot on `end` at `now` ms: flings the chick when that is the high end and the seesaw is at rest. Returns whether it did. */
export function shootEnd(s: SeesawState, end: End, now: number): boolean {
  if (s.flight >= 0 || end === s.chickEnd) return false;
  if (now - s.lastAt < SEESAW.cooldownMs) return false;
  s.lastAt = now;
  s.flight = 0;
  s.flings++;
  return true;
}

/** Moves the flight on; returns true on the frame the chick lands (on the end that was shot, now the low one). */
export function stepFlight(s: SeesawState, dtS: number): boolean {
  if (s.flight < 0) return false;
  s.flight += dtS;
  if (s.flight >= SEESAW.flightS) {
    s.flight = -1;
    s.chickEnd = s.chickEnd === 0 ? 1 : 0;
    return true;
  }
  return false;
}

/** The plank's tilt (radians, positive turns the right end down): the chick's end is down, and while it is flung the shot end is. */
export function plankAngle(s: SeesawState): number {
  const down = s.chickEnd === 1 ? 1 : -1;
  return (s.flight < 0 ? down : -down) * SEESAW.tilt;
}

/** Where the chick is, 0..1 along the flight: an arc from one end to the other. */
export function chickPoint(
  from: { x: number; y: number },
  to: { x: number; y: number },
  share: number,
): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, share));
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - 4 * SEESAW.apexPx * t * (1 - t),
  };
}
