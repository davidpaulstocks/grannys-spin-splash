/**
 * The boomerang (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: it flies a
 * D-shaped loop on its back in `BOOMERANG.flightMs`, up one side, straight across the aimed spot (the
 * D's flat side, so it sweeps along whatever stands at the height aimed at) and down the other side
 * into Granny's hands (its round side), through everything both ways. Its place is a function of time
 * (`loopPoint`), as the ammo's boomerang curve is, but it is still flown by the one flight every bolt
 * has: each frame `followLoop` turns the bolt toward the next point of its loop and paces it to arrive
 * there, so no second flight system is needed. Unit-tested in `tests/unit/payStickyBoomerang.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { BOOMERANG } from './payload2.data';

/** A boomerang's loop and how far round it is. */
export interface BoltPath {
  readonly ox: number;
  readonly oy: number;
  /** Unit vector toward the aimed spot, and the unit normal toward the side it goes out on. */
  readonly ux: number;
  readonly uy: number;
  readonly nx: number;
  readonly ny: number;
  /** Half the way out, px, and how far each side stands from the throw's line, px. */
  readonly half: number;
  readonly wide: number;
  /** The whole loop's length, px, and its time, s. */
  readonly length: number;
  readonly s: number;
  /** Share of the loop flown: 0 at the throw, 0.5 at the aimed spot, 1 home. */
  u: number;
  /** It has passed the aimed spot (what it hit on the way out may be hit again on the way back). */
  turned: boolean;
}

/** A signed power: the sign of `v` with the size of `|v|` to the `e`. */
const spow = (v: number, e: number): number => Math.sign(v) * Math.abs(v) ** e;

/**
 * The point at share `u` of a loop (0 at the throw, 0.5 at the aimed spot, 1 home): a superellipse
 * whose far half is squared off (the D's flat side across the aimed spot) and whose near half is round.
 */
export function loopPoint(
  p: Pick<BoltPath, 'ox' | 'oy' | 'ux' | 'uy' | 'nx' | 'ny' | 'half' | 'wide'>,
  u: number,
): Pt {
  const t = Math.PI * (1 - 2 * Math.max(0, Math.min(1, u)));
  const c = Math.cos(t);
  const e = c >= 0 ? 2 / BOOMERANG.flatness : 1;
  const along = p.half + p.half * spow(c, e);
  const across = p.wide * spow(Math.sin(t), e);
  return { x: p.ox + p.ux * along + p.nx * across, y: p.oy + p.uy * along + p.ny * across };
}

/**
 * The loop for a throw from `o` to `at`. It goes out on the side away from the way it is thrown (to the
 * left of a throw to the right, to the right of a throw to the left or straight up) and comes home on
 * the other.
 */
export function makeLoop(o: Pt, at: Pt): BoltPath {
  const d = Math.max(1, Math.hypot(at.x - o.x, at.y - o.y));
  const ux = (at.x - o.x) / d;
  const uy = (at.y - o.y) / d;
  const side = ux > 0 ? -1 : 1;
  const half = d / 2;
  const wide = Math.min(
    BOOMERANG.maxWidePx,
    Math.max(BOOMERANG.minWidePx, half * BOOMERANG.widthShare),
  );
  const loop = { ox: o.x, oy: o.y, ux, uy, nx: -uy * side, ny: ux * side, half, wide };
  let length = 0;
  let last = loopPoint(loop, 0);
  for (let i = 1; i <= BOOMERANG.pieces; i++) {
    const next = loopPoint(loop, i / BOOMERANG.pieces);
    length += Math.hypot(next.x - last.x, next.y - last.y);
    last = next;
  }
  return { ...loop, length, s: BOOMERANG.flightMs / 1000, u: 0, turned: false };
}

/** The loop as `n` straight pieces (the preview lays its dots along them). */
export function loopPoints(p: BoltPath, n: number = BOOMERANG.pieces): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => loopPoint(p, i / n));
}

/** What `followLoop` sets on a bolt for one frame. */
export interface LoopStep {
  readonly angle: number;
  /** Px a second that reach the loop's next point in this frame. */
  readonly speed: number;
  /** Px left of its way (the bolt lands, home, when the loop is done). */
  readonly left: number;
  /** It crossed the aimed spot this frame. */
  readonly turned: boolean;
}

/** The way a boomerang is given at its throw, px: twice its loop, so it never runs short before home. */
export function loopBudget(p: Pick<BoltPath, 'length'>): number {
  return p.length * BOOMERANG.leftMul;
}

/**
 * One frame of a bolt at (x, y) on loop `p` with `left` px of its way left, `dt` s: where it heads and
 * how fast. Moves `p.u` on. Its way left only ever falls (a rise would read as a bounce to the
 * picture) and stays above this frame's step until it is home, where the step ends it.
 */
export function followLoop(p: BoltPath, x: number, y: number, dt: number, left: number): LoopStep {
  const before = p.u;
  p.u = Math.min(1, p.u + Math.max(0, dt) / p.s);
  const next = loopPoint(p, p.u);
  const gap = Math.hypot(next.x - x, next.y - y);
  const turned = before < 0.5 && p.u >= 0.5;
  if (turned) p.turned = true;
  const home = p.u >= 1;
  return {
    angle: gap > 1e-6 ? Math.atan2(next.y - y, next.x - x) : 0,
    speed: dt > 0 ? gap / dt : 0,
    left: home ? gap : Math.max(left, gap + 1),
    turned,
  };
}

/** How far from the eye a boomerang at share `u` looks (0 near, 1 at the aimed spot), for its picture. */
export function loopDepth(u: number): number {
  return Math.sin(Math.PI * Math.max(0, Math.min(1, u)));
}

/** Seconds from the throw to the aimed spot (the lead for a moving creature uses it). */
export function boomerangApexSeconds(): number {
  return BOOMERANG.flightMs / 2000;
}
