/** Where a swooper flies: its path through the stage, lane choice, clearance and the sling's lead point. Pure maths. */
import { BOLT_SPEED } from '../carnival.data';
import type { Rng } from '../behaviours';
import type { Pt, Zone } from './railRules';
import {
  AMP_FIRST,
  AMP_LAST,
  CHAR_HEIGHT_PER_R,
  CYCLES_FIRST,
  CYCLES_LAST,
  DISC_CLEAR,
  LANE_BOTTOM,
  LANE_TRIES,
  LAST_PLACE_INDEX,
  LOOP_R_MIN,
  LOOP_R_SHARE,
  OFF_EDGE,
  ZONE_SHRINK,
} from './swoop.data';
import { durationFor, kindsFor, pickKind, swoopRadius } from './swoopRules';
import type { SwoopBox, SwoopKind, SwoopPlan } from './swoopTypes';

const PENDULUM_THETA = 0.6;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const between = (rng: Rng, lo: number, hi: number): number => lo + (hi - lo) * rng();
const along = (idx: number): number => clamp01(idx / LAST_PLACE_INDEX);

/** A triangle wave of `v` (period 1), -1 to 1. */
function triangle(v: number): number {
  return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * v));
}

/** Where the instrument is `u` (0 to 1, clamped) of the way along its crossing. */
export function swoopAt(p: SwoopPlan, u: number): Pt {
  const t = clamp01(u);
  if (p.kind === 'pendulum') {
    const th = -p.theta + p.theta * (1 - Math.cos(Math.PI * t));
    return { x: p.pivot.x + p.dir * p.len * Math.sin(th), y: p.pivot.y + p.len * Math.cos(th) };
  }
  const x = p.x0 + (p.x1 - p.x0) * t;
  switch (p.kind) {
    case 'sine':
      return { x, y: p.cy + p.amp * Math.sin(2 * Math.PI * p.cycles * t) };
    case 'zigzag':
      return { x, y: p.cy + p.amp * triangle(p.cycles * t) };
    case 'dive':
      return { x, y: p.cy - p.amp + 2 * p.amp * Math.sin(Math.PI * t) ** 2 };
    default: {
      // A loop-the-loop in the middle of the crossing: forward along the bottom, back along the top.
      const w = clamp01((t - 0.3) / 0.4);
      const phi = 2 * Math.PI * (w * w * (3 - 2 * w));
      // The forward travel slows to a quarter while it loops, so the circle really is a loop.
      const slow = 1 / 0.7;
      const gx =
        t < 0.3 ? slow * t : t < 0.7 ? slow * (0.3 + 0.25 * (t - 0.3)) : slow * (0.4 + (t - 0.7));
      return {
        x: p.x0 + (p.x1 - p.x0) * gx + p.dir * p.loopR * Math.sin(phi),
        y: p.cy - p.loopR + p.loopR * Math.cos(phi),
      };
    }
  }
}

/** The lowest and highest centre line a lane may take for a character of hit radius `r` in `box`, its feet staying above `floorY` (the blaster). */
function laneRange(box: SwoopBox, r: number, floorY: number): { lo: number; hi: number } {
  const h = box.bottom - box.top;
  const half = (r * CHAR_HEIGHT_PER_R) / 2;
  const lo = box.top + r * 0.7;
  return { lo, hi: Math.max(lo, Math.min(box.top + h * LANE_BOTTOM, floorY - half)) };
}

/**
 * One crossing of `kind` in `box`, entering from the `dir` side beyond `edge` (the screen's edges),
 * with a random lane and swing. Null when the playfield has no room for the shape.
 */
export function planSwoop(
  kind: SwoopKind,
  dir: 1 | -1,
  box: SwoopBox,
  edge: { left: number; right: number },
  idx: number,
  r: number,
  rng: Rng,
  floorY: number,
): SwoopPlan | null {
  const h = box.bottom - box.top;
  const f = along(idx);
  const { lo, hi } = laneRange(box, r, floorY);
  const amp = Math.min(
    h * (AMP_FIRST + (AMP_LAST - AMP_FIRST) * f) * between(rng, 0.8, 1.2),
    0.2 * (hi - lo),
  );
  const loopR = Math.max(LOOP_R_MIN, h * LOOP_R_SHARE);
  const cycles = (CYCLES_FIRST + (CYCLES_LAST - CYCLES_FIRST) * f) * (kind === 'zigzag' ? 1.1 : 1);
  const off = r * OFF_EDGE;
  const from = dir > 0 ? edge.left - off : edge.right + off;
  const to = dir > 0 ? edge.right + off : edge.left - off;
  const half = (edge.right - edge.left) / 2 + off;
  const len = half / Math.sin(PENDULUM_THETA);
  let a = lo + amp;
  let b = hi - amp;
  if (kind === 'loop') {
    a = lo + loopR * 2;
    b = hi;
  } else if (kind === 'pendulum') {
    // Its ends swing up as they leave: where it crosses the screen's edge it must still be on the stage.
    const rise = len * (1 - Math.cos(Math.asin(Math.min(1, (edge.right - edge.left) / 2 / len))));
    a = Math.max(lo + h * 0.1, box.top + r * 0.5 + rise);
    b = hi;
  } else if (kind === 'dive') {
    a = lo + amp;
    b = hi - amp;
  }
  if (b < a) return null;
  const cy = between(rng, a, b);
  return {
    kind,
    dir,
    x0: from,
    x1: to,
    cy,
    amp,
    cycles,
    loopR,
    pivot: { x: (edge.left + edge.right) / 2, y: cy - len },
    len,
    theta: PENDULUM_THETA,
    durS: durationFor(idx, rng),
    r,
  };
}

const SAMPLES = 44;

/** True when a character riding `plan` never overlaps a zone while it is within the screen's width. */
export function planClear(
  plan: SwoopPlan,
  zones: readonly Zone[],
  edge: { left: number; right: number },
): boolean {
  for (let i = 0; i <= SAMPLES; i++) {
    const q = swoopAt(plan, i / SAMPLES);
    if (q.x < edge.left - plan.r || q.x > edge.right + plan.r) continue;
    for (const z of zones)
      if (Math.hypot(q.x - z.x, q.y - z.y) < z.r * ZONE_SHRINK + plan.r * DISC_CLEAR) return false;
  }
  return true;
}

/**
 * A clear crossing: the shape picked (never `prev`) if the stage has room for it, else another that is
 * not `prev` either; null when none fits after `LANE_TRIES` tries each (the swoop is put off). The
 * character's feet stay above `floorY`.
 */
export function chooseSwoop(
  prev: SwoopKind | null,
  idx: number,
  box: SwoopBox,
  edge: { left: number; right: number },
  zones: readonly Zone[],
  rng: Rng,
  floorY: number = box.bottom,
): SwoopPlan | null {
  const r = swoopRadius(box.right - box.left, box.bottom - box.top);
  const first = pickKind(prev, idx, rng);
  const kinds = [first, ...kindsFor(idx).filter((k) => k !== prev && k !== first)];
  for (const kind of kinds) {
    for (let i = 0; i < LANE_TRIES; i++) {
      const dir: 1 | -1 = rng() < 0.5 ? -1 : 1;
      const plan = planSwoop(kind, dir, box, edge, idx, r, rng, floorY);
      if (plan && planClear(plan, zones, edge)) return plan;
    }
  }
  return null;
}

/**
 * Where a bomb fired now from `muzzle` should aim to meet a character at `u` that moves
 * `uPerS` a second: its place at the bomb's flight time, found in two passes.
 */
export function leadPoint(plan: SwoopPlan, u: number, uPerS: number, muzzle: Pt): Pt {
  let p = swoopAt(plan, u);
  for (let i = 0; i < 2; i++) {
    const tau = Math.hypot(p.x - muzzle.x, p.y - muzzle.y) / BOLT_SPEED;
    p = swoopAt(plan, u + tau * uPerS);
  }
  return p;
}

/** Where the character first comes inside the screen's width (the warning's arrow points there). */
export function entryPoint(plan: SwoopPlan, edge: { left: number; right: number }): Pt {
  for (let i = 0; i <= 100; i++) {
    const p = swoopAt(plan, i / 100);
    if (p.x >= edge.left && p.x <= edge.right) return p;
  }
  return swoopAt(plan, 0);
}
