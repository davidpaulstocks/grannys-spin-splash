/** Pure rules of the hose (lane 2): when water flows, how fast it is fired, where it is aimed, what counts as a landing. */

export interface FlowState {
  /** Water is running now (a mouse over the game, a finger down, or a finger's linger). */
  readonly flowing: boolean;
  /** The last time the trigger was held (a mouse counts as held while over the game). */
  readonly lastHeldAt: number;
  /** The last time `flowing` was true. */
  readonly lastFlowAt: number;
}

export interface FlowInput {
  /** The latest aim input was a finger. */
  readonly touch: boolean;
  /** A finger or key is down (touch only). */
  readonly down: boolean;
  /** The pointer has moved or touched and, for a mouse, is over the game. */
  readonly hasAimed: boolean;
  readonly paused: boolean;
  readonly leaving: boolean;
}

export const IDLE_FLOW: FlowState = { flowing: false, lastHeldAt: -1e9, lastFlowAt: -1e9 };

/**
 * One frame of the flow gate. A mouse sprays whenever it has moved over the game (no press, no
 * linger: it stops the moment it leaves). A finger sprays while down and `lingerMs` after. A pause
 * or a leaving scene stops it at once and forgets the linger.
 */
export function nextFlow(
  prev: FlowState,
  inp: FlowInput,
  now: number,
  lingerMs: number,
): FlowState {
  if (inp.paused || inp.leaving) return IDLE_FLOW;
  const held = inp.hasAimed && (!inp.touch || inp.down);
  const lastHeldAt = held ? now : prev.lastHeldAt;
  const flowing = held || (inp.touch && now - lastHeldAt < lingerMs);
  return { flowing, lastHeldAt, lastFlowAt: flowing ? now : prev.lastFlowAt };
}

/** A landing counts only while water is running, or just after (a shot already in the air). */
export function landingCounts(state: FlowState, now: number, graceMs: number): boolean {
  return state.flowing || now - state.lastFlowAt <= graceMs;
}

/** A press makes a splash only if `gapMs` has passed since the last one. */
export function splashAllowed(now: number, lastAt: number, gapMs: number): boolean {
  return now - lastAt >= gapMs;
}

/** True when `p` is inside the rig's floor circle: water never lands there. */
export function insideFloor(
  p: { readonly x: number; readonly y: number },
  floor: { readonly x: number; readonly y: number; readonly r: number } | null,
): boolean {
  return floor !== null && Math.hypot(p.x - floor.x, p.y - floor.y) < floor.r;
}

/** How many volleys are due at `now` (at most `max`), and when the next is. A long gap resumes from now, not from a backlog. */
export function dueVolleys(
  nextAt: number,
  now: number,
  intervalMs: number,
  max: number,
): { readonly count: number; readonly nextAt: number } {
  if (now < nextAt) return { count: 0, nextAt };
  const behind = Math.floor((now - nextAt) / intervalMs) + 1;
  const count = Math.min(max, behind);
  return { count, nextAt: behind > max ? now + intervalMs : nextAt + count * intervalMs };
}

/**
 * Where to aim so a shot of `speed` that sags under `gravity` ends on `target` (it flies
 * `dist / speed` seconds and drops half of gravity times that squared).
 */
export function liftedAim(
  origin: { readonly x: number; readonly y: number },
  target: { readonly x: number; readonly y: number },
  speed: number,
  gravity: number,
): { x: number; y: number } {
  const dist = Math.hypot(target.x - origin.x, target.y - origin.y);
  const seconds = dist / speed;
  return { x: target.x, y: target.y - 0.5 * gravity * seconds * seconds };
}

/** Seconds of water one shot stands for, so a blaster's total is one second of water a second whatever its cadence. */
export function secondsPerShot(intervalMs: number, streams: number): number {
  return intervalMs / 1000 / Math.max(1, streams);
}

/** Stereo pan, -1 to 1, of a point `x` across a screen centred on `centreX` and `span` wide. */
export function panFor(x: number, centreX: number, span: number): number {
  return Math.max(-1, Math.min(1, (x - centreX) / (span / 2)));
}

/** Which way the steering keys point: -1, 0 or 1 across and down (opposite keys cancel). */
export function keyDirection(
  left: boolean,
  right: boolean,
  up: boolean,
  down: boolean,
): { readonly dx: number; readonly dy: number } {
  return { dx: (right ? 1 : 0) - (left ? 1 : 0), dy: (down ? 1 : 0) - (up ? 1 : 0) };
}

/**
 * The aim after `deltaMs` of a steering key held toward (`dx`, `dy`): it moves `pxPerS` a second
 * (a diagonal no faster than a straight line) and stays inside `bounds`.
 */
export function steerPoint(
  from: { readonly x: number; readonly y: number },
  dx: number,
  dy: number,
  deltaMs: number,
  pxPerS: number,
  bounds: {
    readonly left: number;
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
  },
): { x: number; y: number } {
  const len = Math.hypot(dx, dy);
  if (len === 0) return { x: from.x, y: from.y };
  const step = (pxPerS * Math.max(0, deltaMs)) / 1000 / len;
  return {
    x: Math.max(bounds.left, Math.min(bounds.right, from.x + dx * step)),
    y: Math.max(bounds.top, Math.min(bounds.bottom, from.y + dy * step)),
  };
}
