/**
 * How each carnival target moves (pure, unit-tested). A target is spawned just off the field with
 * `spawnMotion`, stepped with `stepMotion`, and is gone once it has been on the field and left it.
 * Everything random comes from the injected `rng` so tests are exact.
 */

import { CALM_WAVES } from './calm/calm.data';
import { pick } from './calm/calmRules';
import { OFFSCREEN_MARGIN_PX } from './carnival.data';
import { spawnSetPiece, stepSetPiece } from './setpiece/setPieceMotion';
import { isSetPieceMove } from './setpiece/setPieceMoves';
import type { BehaviourId } from './targets.data';

export interface Bounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** Where creatures that fly up from below come on (the play line), when `bottom` has been lifted by the near floor. */
  readonly enter?: number;
}

export interface Motion {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds since it was thrown. */
  age: number;
  /** -1 or 1: the side it came from. */
  dir: number;
  phase: number;
  /** The anchor an orbit circles, or the rest line of a wave. */
  cx: number;
  cy: number;
  /** Size of the wave or radius of the orbit, px. */
  amp: number;
  /** Seconds before it heads off the nearest side (Infinity: it leaves by itself). */
  life: number;
  leaving: boolean;
  /** Has been inside the field at least once. */
  entered: boolean;
  /** 0 (unseen, cannot be hit) to 1: kept by the set pieces' moves, absent for the rest. */
  show?: number;
}

export type Rng = () => number;

const GRAVITY = 900;
/** Slower speeds along the same arc: gravity goes by the square. */
const gravity = (): number => GRAVITY * pick(1, CALM_WAVES.hang ** 2);
const BOUNCE_G = 820;
const TRI = 2 / Math.PI;
const LEAVE_BOOST = 2.4;
/** A swayer drops in this many times faster until it is wholly on the stage (it hung about over the HUD). */
const SWAY_ENTER = 4;
const HARD_AGE_S = 45;
const ENTER_GRACE = 0.4;
const HOVER_ENTER_S = 1.4;
const HOVER_SPAN_SHARE = 0.28;

const between = (rng: Rng, lo: number, hi: number): number => lo + (hi - lo) * rng();
const tri = (t: number): number => Math.asin(Math.sin(t)) * TRI;

/** How long a looping behaviour stays before it leaves, s. */
const LIFE_S: Partial<Record<BehaviourId, number>> = {
  bounce: 11,
  orbit: 9,
  drift: 10,
  hover: 15,
};

/** Keeps a lane whose path swings `reach` px either side of its line inside the field (so inside the play area), by moving the line. */
function fitLane(m: Motion, bounds: Bounds, size: number, reach: number): void {
  const lo = bounds.top + size / 2 + reach;
  const hi = bounds.bottom - size / 2 - reach;
  m.y = m.cy = hi > lo ? Math.min(hi, Math.max(lo, m.cy)) : (lo + hi) / 2;
}

/** A fresh motion for `b`, placed just off the field. */
export function spawnMotion(
  b: BehaviourId,
  size: number,
  speed: number,
  bounds: Bounds,
  rng: Rng,
): Motion {
  const dir = rng() < 0.5 ? -1 : 1;
  const half = size / 2 + OFFSCREEN_MARGIN_PX / 2;
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  const m: Motion = {
    x: dir > 0 ? bounds.left - half : bounds.right + half,
    y: bounds.top + height * between(rng, 0.15, 0.85),
    vx: dir * speed,
    vy: 0,
    age: 0,
    dir,
    phase: rng() * Math.PI * 2,
    cx: 0,
    cy: 0,
    amp: 0,
    life: LIFE_S[b] ?? Infinity,
    leaving: false,
    entered: false,
  };
  m.cy = m.y;
  switch (b) {
    case 'zigzag':
      // A shallow lane (the near floor lifts its edge) takes a shallower weave, so it never dips below it.
      m.amp = Math.min(between(rng, 60, 130), Math.max(20, (height - size) / 2));
      fitLane(m, bounds, size, m.amp);
      break;
    case 'arc':
    case 'rise':
    case 'sway': {
      m.x = bounds.left + width * between(rng, 0.12, 0.88);
      m.cx = m.x;
      if (b === 'arc') {
        m.y = (bounds.enter ?? bounds.bottom) + half;
        const apex = ((bounds.enter ?? bounds.bottom) - bounds.top) * between(rng, 0.55, 0.85);
        m.vy = -Math.sqrt(2 * gravity() * apex);
        m.vx = (rng() - 0.5) * speed * 0.9;
      } else if (b === 'rise') {
        m.y = (bounds.enter ?? bounds.bottom) + half;
        m.vx = 0;
        m.vy = -speed;
      } else {
        m.y = bounds.top - half;
        m.vx = 0;
        m.vy = speed * 0.5;
        m.amp = between(rng, 90, 150);
      }
      break;
    }
    case 'bounce':
      m.vy = 0;
      break;
    case 'orbit':
      m.x = bounds.left + width * between(rng, 0.2, 0.8);
      m.y = bounds.top + height * between(rng, 0.25, 0.7);
      m.cx = m.x;
      m.cy = m.y;
      m.amp = between(rng, 90, 150);
      fitLane(m, bounds, size, m.amp * 0.7);
      m.vx = dir * 26;
      m.vy = 0;
      break;
    case 'drift':
    case 'ghost':
      m.vx = dir * speed * (b === 'ghost' ? 0.8 : 0.6);
      break;
    case 'dash':
      m.amp = between(rng, 10, 24);
      fitLane(m, bounds, size, m.amp);
      break;
    case 'hover':
      m.cx = bounds.left + width * between(rng, 0.4, 0.6);
      m.cy = bounds.top + height * between(rng, 0.3, 0.45);
      m.amp = width * HOVER_SPAN_SHARE;
      m.vx = 0;
      break;
    case 'anchor':
      m.vx = 0;
      m.life = Infinity;
      break;
    default:
      if (isSetPieceMove(b)) spawnSetPiece(b, m, size, bounds, rng);
      break;
  }
  return m;
}

/** Advances `m` by `dt` seconds. */
export function stepMotion(
  b: BehaviourId,
  m: Motion,
  dt: number,
  bounds: Bounds,
  speed: number,
  size = 100,
): void {
  m.age += dt;
  if (!m.entered && inside(m, bounds, 0)) m.entered = true;
  if (!m.leaving && m.age > m.life) {
    m.leaving = true;
    const toRight = m.x > (bounds.left + bounds.right) / 2;
    m.vx = (toRight ? 1 : -1) * Math.max(speed, 200) * LEAVE_BOOST;
    m.vy = 0;
    m.dir = toRight ? 1 : -1;
  }
  if (m.leaving) {
    m.x += m.vx * dt;
    return;
  }
  switch (b) {
    case 'straight':
    case 'ghost':
      m.x += m.vx * dt;
      break;
    case 'dash':
      m.x += m.vx * dt;
      m.y = m.cy + Math.sin(m.age * 9 + m.phase) * m.amp;
      break;
    case 'zigzag':
      m.x += m.vx * dt;
      m.y = m.cy + tri(m.age * 2.6 + m.phase) * m.amp;
      break;
    case 'arc':
      m.vy += gravity() * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      break;
    case 'rise':
      m.y += m.vy * dt;
      m.x = m.cx + Math.sin(m.age * 2 + m.phase) * 38;
      break;
    case 'sway':
      // It floats down from the top and settles on the play line: nothing to shoot lives below it.
      m.y = Math.min(
        m.y + m.vy * dt * (m.y < bounds.top + size / 2 ? SWAY_ENTER : 1),
        bounds.bottom - size / 2,
      );
      m.x = m.cx + Math.sin(m.age * 1.6 + m.phase) * m.amp;
      break;
    case 'bounce': {
      const floor = bounds.bottom - size / 2;
      m.vy += BOUNCE_G * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y > floor && m.vy > 0) {
        m.y = floor;
        m.vy = -Math.sqrt(
          2 *
            BOUNCE_G *
            (floor - bounds.top) *
            (0.4 + 0.25 * Math.abs(Math.sin(m.phase * 7 + m.age))),
        );
      }
      break;
    }
    case 'orbit': {
      m.cx += m.vx * dt;
      const a = m.phase + m.dir * m.age * (speed || 1);
      m.x = m.cx + Math.cos(a) * m.amp;
      m.y = m.cy + Math.sin(a) * m.amp * 0.7;
      break;
    }
    case 'drift': {
      const heading = Math.sin(m.age * 0.9 + m.phase) * 1.2;
      m.x += m.vx * dt;
      m.y += Math.sin(heading) * Math.abs(m.vx) * dt * 1.4;
      m.y = Math.min(bounds.bottom - size / 2, Math.max(bounds.top + size / 2, m.y));
      break;
    }
    case 'hover': {
      const k = Math.min(1, m.age / HOVER_ENTER_S);
      const ease = 1 - (1 - k) * (1 - k);
      const startX = m.dir > 0 ? bounds.left - size : bounds.right + size;
      m.x = startX + (m.cx - startX) * ease + Math.sin(m.age * 0.7 + m.phase) * m.amp * k;
      m.y = m.cy + Math.sin(m.age * 1.1 + m.phase) * 36 * k;
      break;
    }
    case 'anchor':
      break;
    default:
      if (isSetPieceMove(b)) stepSetPiece(b, m, dt, bounds, size);
  }
}

/** 0 to 1: how solid a ghost is right now (1 for everything that is not a ghost). */
export function ghostAlpha(b: BehaviourId, m: Motion): number {
  if (b !== 'ghost') return m.show ?? 1;
  return 0.5 + 0.5 * Math.sin(m.age * 2.2 + m.phase);
}

/** A ghost can only be hit while it is at least this solid. */
export const GHOST_SOLID = 0.4;

function inside(m: Motion, bounds: Bounds, margin: number): boolean {
  return (
    m.x > bounds.left - margin &&
    m.x < bounds.right + margin &&
    m.y > bounds.top - margin &&
    m.y < (bounds.enter ?? bounds.bottom) + margin
  );
}

/** True once it has been on the field and is now past its edge by the margin (or is hopelessly old). */
export function isGone(m: Motion, size: number, bounds: Bounds): boolean {
  if (m.age > HARD_AGE_S) return true;
  // One that runs off before it ever came right in is gone too (a singer at the very edge flew on for ever, its drops pinned to the screen's side).
  if (m.age < ENTER_GRACE || !(m.entered || m.leaving)) return false;
  return !inside(m, bounds, OFFSCREEN_MARGIN_PX / 2 + size / 2);
}
