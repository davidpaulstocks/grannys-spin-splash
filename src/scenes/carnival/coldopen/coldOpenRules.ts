/** The cold open's pure rules (unit-tested): which beat is live, the hit that is always landed, his pose and the story's clock. */

import { ARC } from '../arc.data';
import { COLD_OPEN, POSE, ARC_SHOT } from './coldOpen.data';

export type OpenBeat = 'flight' | 'hold' | 'shot' | 'flee' | 'done';

/** What the cold open knows. `storyMs` runs slowed between the miss and the hit; `realMs` never does. */
export interface OpenState {
  realMs: number;
  storyMs: number;
  /** Real ms when the shot was fired (a press, a hover or the game's own), else null. */
  firedAtMs: number | null;
  /** Ms since the shot landed, else null. */
  sinceImpactMs: number | null;
  hoverMs: number;
  autoArc: boolean;
  /** Real ms at which the game fires for a player who never does; a short open (a later world) gives it up soon. */
  forcedHitAtMs: number;
  /** Story-time speed while he hangs: 1 in a short open (no slow-motion lesson after the first world). */
  slowScale: number;
}

/** `short` is a later world's open: no lesson, he is hit by the game after a moment unless the player is quicker. */
export function newOpen(short = false): OpenState {
  return {
    forcedHitAtMs: short ? COLD_OPEN.shortHitAtMs : COLD_OPEN.forcedHitAtMs,
    slowScale: short ? 1 : COLD_OPEN.slowScale,
    realMs: 0,
    storyMs: 0,
    firedAtMs: null,
    sinceImpactMs: null,
    hoverMs: 0,
    autoArc: false,
  };
}

/** What happened this step. */
export interface OpenEvents {
  fired: boolean;
  impact: boolean;
  autoArc: boolean;
  done: boolean;
}

export interface OpenInput {
  pressed: boolean;
  /** The pointer is resting on him (a mouse that has moved onto him). */
  hovering: boolean;
}

/** The story clock's speed: normal until the miss, slow while he hangs, normal again once he is hit. */
export function timeScale(s: OpenState): number {
  if (s.firedAtMs !== null) return 1;
  return s.storyMs >= COLD_OPEN.missAtMs ? s.slowScale : 1;
}

/** Moves the clocks on by `dtRealMs`; a frozen frame (hit-stop) moves the story but not the shot. */
export function stepOpen(
  s: OpenState,
  dtRealMs: number,
  input: OpenInput,
  frozen: boolean,
): OpenEvents {
  const ev: OpenEvents = { fired: false, impact: false, autoArc: false, done: false };
  if (frozen) return ev;
  s.realMs += dtRealMs;
  s.storyMs += dtRealMs * timeScale(s);
  if (s.firedAtMs === null) {
    s.hoverMs = input.hovering ? s.hoverMs + dtRealMs : 0;
    const hoverFires = s.hoverMs >= COLD_OPEN.hoverFireMs;
    if (input.pressed || hoverFires || s.realMs >= s.forcedHitAtMs) {
      s.firedAtMs = s.realMs;
      ev.fired = true;
    } else if (!s.autoArc && s.realMs >= COLD_OPEN.autoArcAtMs) {
      s.autoArc = true;
      ev.autoArc = true;
    }
  } else if (s.sinceImpactMs === null) {
    if (s.realMs - s.firedAtMs >= COLD_OPEN.hitFlightMs) {
      s.sinceImpactMs = s.realMs - s.firedAtMs - COLD_OPEN.hitFlightMs;
      ev.impact = true;
    }
  } else {
    const was = s.sinceImpactMs;
    s.sinceImpactMs += dtRealMs;
    if (was < COLD_OPEN.fleeMs && s.sinceImpactMs >= COLD_OPEN.fleeMs) ev.done = true;
  }
  return ev;
}

export function beatOf(s: OpenState): OpenBeat {
  if (s.sinceImpactMs !== null) return s.sinceImpactMs >= COLD_OPEN.fleeMs ? 'done' : 'flee';
  if (s.firedAtMs !== null) return 'shot';
  return s.storyMs >= COLD_OPEN.missAtMs ? 'hold' : 'flight';
}

/** True until his hit: no wave is thrown while the cold open holds the stage. */
export function holdsWaves(s: OpenState): boolean {
  return s.sinceImpactMs === null;
}

/** Where the round's story clock stands: the cage waits for the hit; the cage he carried travels to the corner and stays there. */
export function arcClockMs(s: OpenState): number {
  if (s.sinceImpactMs === null) return 0;
  // The carried cage has flown to the corner by `cageDropAfterImpactMs`; the corner cage is simply there then (no fall).
  if (s.sinceImpactMs >= COLD_OPEN.cageDropAfterImpactMs)
    return ARC.dropAtMs + ARC.dropMs + (s.sinceImpactMs - COLD_OPEN.cageDropAfterImpactMs);
  return s.sinceImpactMs + ARC.dropAtMs - COLD_OPEN.cageDropAfterImpactMs;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const easeIn = (k: number): number => k * k;
const easeOut = (k: number): number => 1 - (1 - k) * (1 - k);

export interface Pose {
  /** Shares of the view (x from its left, y from its top). */
  x: number;
  y: number;
  rot: number;
  /** 1 at rest; a fist-shake swell after the hit. */
  scale: number;
}

/** His pose at the state: in from frame zero's place to the hang, a bob, then the spin and flight off the top right. */
export function blowdryPose(s: OpenState): Pose {
  if (s.sinceImpactMs !== null) {
    const k = clamp01(s.sinceImpactMs / COLD_OPEN.fleeMs);
    const shake = s.sinceImpactMs < COLD_OPEN.fistShakeMs;
    return {
      x: lerp(POSE.hold.x, POSE.exit.x, easeIn(k)),
      y: lerp(POSE.hold.y, POSE.exit.y, easeIn(k)) - 0.08 * Math.sin(k * Math.PI),
      rot: easeOut(k) * COLD_OPEN.spinTurns * Math.PI * 2,
      scale: shake ? 1 + 0.12 * Math.sin((s.sinceImpactMs / COLD_OPEN.fistShakeMs) * Math.PI) : 1,
    };
  }
  const k = easeOut(clamp01(s.storyMs / COLD_OPEN.missAtMs));
  const bob = Math.sin((s.storyMs / 1000) * POSE.bobPerS * Math.PI * 2);
  return {
    x: lerp(POSE.start.x, POSE.hold.x, k),
    y: lerp(POSE.start.y, POSE.hold.y, k),
    rot: 0.05 * bob,
    scale: 1,
  };
}

/** Whether a point (shares or px, the caller's units) is within `radius` of his centre. */
export function pointerOnHim(
  px: number,
  py: number,
  hx: number,
  hy: number,
  radius: number,
): boolean {
  return Math.hypot(px - hx, py - hy) <= radius;
}

/** A point on a quadratic curve from `a` through control `c` to `b` at `u` (0 to 1, and past 1 along the same curve). */
export function curvePoint(
  a: { x: number; y: number },
  c: { x: number; y: number },
  b: { x: number; y: number },
  u: number,
): { x: number; y: number } {
  const v = 1 - u;
  return {
    x: v * v * a.x + 2 * v * u * c.x + u * u * b.x,
    y: v * v * a.y + 2 * v * u * c.y + u * u * b.y,
  };
}

/** The head of Granny's first arc along its curve at story time: from its frame-zero place to past the end (it keeps flying, slowly, while he hangs). */
export function firstArcHead(storyMs: number): number {
  return ARC_SHOT.headStart + (1.25 - ARC_SHOT.headStart) * (storyMs / COLD_OPEN.missAtMs);
}

/** The head of the second arc: it launches at its real time, flies to its stall point and waits there. */
export function secondArcHead(realMs: number): number {
  const k = clamp01((realMs - COLD_OPEN.autoArcAtMs) / 500);
  return ARC_SHOT.stallAt * easeOut(k);
}

/** The prize lends its blaster for `ms`: how much is left at `now` (0 when over or not begun). */
export function lendLeftMs(startedAt: number | null, now: number, ms: number): number {
  if (startedAt === null) return 0;
  return Math.max(0, ms - (now - startedAt));
}
