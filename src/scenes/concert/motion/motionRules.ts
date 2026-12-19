/**
 * Where a moving instrument is at any moment (pure, unit-tested): its cycle, how fast it goes (a
 * finger gets a slower pace, and nothing goes faster than a hand can follow), the offset from home
 * it has reached, a place's prediction of where it will be, and what a mover pays.
 */

import { BIG_PAY, SMALL_PAY } from './kinds.data';
import {
  BELT_DUCK_ALPHA,
  BELT_FADE_CELLS,
  BELT_SPEED_PX_S,
  FINGER_BELT_SPEED_PX_S,
  FINGER_MAX_SPEED_PX_S,
  FINGER_PACE,
  FINGER_POP_UP_MS,
  MAX_SPEED_PX_S,
  MOVER_PAY,
  PERIOD_S,
  POP_DOWN_ALPHA,
  POP_DOWN_DROP,
  POP_DOWN_MS,
  POP_DOWN_SCALE,
  POP_EASE_MS,
  POP_HITTABLE,
  POP_UP_MS,
} from './motion.data';
import { loopOffset, loopPeriodS, tossAt, tossTimes, type LoopKind } from './kindRules';
import type { Body, Offset, SeatMotion } from './motion.types';

const FULL_TURN = Math.PI * 2;

/** The fastest an instrument may travel, px a second: `finger` is a player on a touchscreen. */
export function speedFor(finger: boolean): number {
  return finger ? FINGER_MAX_SPEED_PX_S : MAX_SPEED_PX_S;
}

/** A belt's speed, px a second. */
export function beltSpeed(finger: boolean): number {
  return finger ? FINGER_BELT_SPEED_PX_S : BELT_SPEED_PX_S;
}

/** A pop-up's whole cycle, ms: down, then up. */
export function popCycleMs(finger: boolean): number {
  return POP_DOWN_MS + (finger ? FINGER_POP_UP_MS : POP_UP_MS);
}

/** True for the kinds that turn through radians at a steady rate. */
function isLoop(kind: SeatMotion['kind']): kind is 'sway' | 'bob' | 'orbit' | LoopKind {
  return kind !== 'conveyor' && kind !== 'pop' && kind !== 'toss';
}

/** Radians a second a slide, bob or orbit turns at: its own pace, never so fast that the path outruns `speedFor`. */
export function omegaFor(m: SeatMotion, finger: boolean): number {
  if (!isLoop(m.kind)) return 0;
  const period =
    m.kind === 'sway' || m.kind === 'bob' || m.kind === 'orbit'
      ? PERIOD_S[m.kind]
      : loopPeriodS(m.kind);
  const base = (FULL_TURN / period) * (finger ? FINGER_PACE : 1) * (m.pace ?? 1);
  const reach =
    m.kind === 'sway'
      ? m.rx
      : m.kind === 'bob'
        ? m.ry
        : Math.max(m.rx, m.kind === 'zigzag' ? m.ry * 2 : m.ry);
  return Math.min(base, speedFor(finger) / Math.max(1, reach));
}

/** The cycle position after `dtS` more seconds (radians; a belt's shift in px; a pop-up's clock in ms). */
export function advance(m: SeatMotion, phase: number, dtS: number, finger: boolean): number {
  switch (m.kind) {
    case 'conveyor':
      return phase + dtS * beltSpeed(finger) * m.dir;
    case 'pop':
    case 'toss':
      return phase + dtS * 1000;
    default:
      return phase + dtS * omegaFor(m, finger);
  }
}

/** Where a cycle starts: a rail or an orbit at its middle going one way, a belt unmoved, a pop-up already up. */
export function startPhase(m: SeatMotion, finger: boolean): number {
  if (m.kind === 'conveyor') return 0;
  if (m.kind === 'pop') return m.start * popCycleMs(finger);
  if (m.kind === 'toss') return m.start * tossTimes(m, finger, speedFor(finger)).cycle;
  return m.start;
}

function smooth(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

/** How far up a pop-up is (0 hidden, 1 fully up) at clock `ms`. */
export function popOpen(ms: number, finger: boolean): number {
  const cycle = popCycleMs(finger);
  const u = ((ms % cycle) + cycle) % cycle;
  if (u < POP_DOWN_MS) return 0;
  return Math.min(
    smooth((u - POP_DOWN_MS) / POP_EASE_MS),
    1 - smooth((u - (cycle - POP_EASE_MS)) / POP_EASE_MS),
  );
}

/** A belt seat's place along the belt now, px, for the shift `phase`. */
export function beltPosition(m: SeatMotion, homeX: number, phase: number): number {
  const belt = m.belt;
  if (!belt) return homeX;
  const length = belt.right - belt.left;
  return belt.left + ((((homeX - belt.left + phase) % length) + length) % length);
}

/** The offset from home the motion has reached at cycle position `phase`. */
export function offsetOf(m: SeatMotion, phase: number, home: Body, finger: boolean): Offset {
  switch (m.kind) {
    case 'sway':
      return { dx: m.rx * Math.sin(phase), dy: 0, scale: 1, alpha: 1, ducked: false };
    case 'bob':
      return { dx: 0, dy: m.ry * Math.sin(phase), scale: 1, alpha: 1, ducked: false };
    case 'orbit':
      return {
        dx: m.rx * Math.cos(phase),
        dy: m.ry * Math.sin(phase),
        scale: 1,
        alpha: 1,
        ducked: false,
      };
    case 'toss': {
      const { up } = tossAt(m, phase, finger, speedFor(finger));
      return { dx: 0, dy: -up, scale: 1, alpha: 1, ducked: false };
    }
    case 'ricochet':
    case 'zigzag':
    case 'pendulum':
      return { ...loopOffset(m, phase), scale: 1, alpha: 1, ducked: false };
    case 'conveyor': {
      const belt = m.belt;
      if (!belt) return { dx: 0, dy: 0, scale: 1, alpha: 1, ducked: false };
      const at = beltPosition(m, home.x, phase);
      const fade = Math.max(1, m.rx * BELT_FADE_CELLS);
      const alpha = Math.min(1, Math.max(0, Math.min(at - belt.left, belt.right - at) / fade));
      return { dx: at - home.x, dy: 0, scale: 1, alpha, ducked: alpha < BELT_DUCK_ALPHA };
    }
    case 'pop': {
      const open = popOpen(phase, finger);
      return {
        dx: 0,
        dy: (1 - open) * home.r * POP_DOWN_DROP,
        scale: POP_DOWN_SCALE + (1 - POP_DOWN_SCALE) * open,
        alpha: POP_DOWN_ALPHA + (1 - POP_DOWN_ALPHA) * open,
        ducked: open < POP_HITTABLE,
      };
    }
  }
}

/** The same offset eased in by `ramp` (0 to 1): a new layout's movers start from rest, and a pop-up from fully up. A belt is eased by its speed instead. */
export function eased(o: Offset, kind: SeatMotion['kind'], ramp: number): Offset {
  if (kind === 'conveyor' || ramp >= 1) return o;
  const mix = (v: number, rest: number): number => rest + (v - rest) * ramp;
  return {
    dx: o.dx * ramp,
    dy: o.dy * ramp,
    scale: mix(o.scale, 1),
    alpha: mix(o.alpha, 1),
    ducked: false,
  };
}

/** True while the instrument is on the move (a pop-up counts: it is never still). */
export function isMoving(m: SeatMotion | null): boolean {
  return m !== null;
}

/** What a musician pays against an ordinary one: movers pay `MOVER_PAY` times, a big instrument less and a small one more. */
export function moverWeight(m: SeatMotion | null, ramp: number, size = 1): number {
  const sized = size > 1 ? BIG_PAY : size < 1 ? SMALL_PAY : 1;
  return (m !== null && !m.gentle && ramp >= 1 ? MOVER_PAY : 1) * sized;
}
