/**
 * THE EARNED BOSS as pure rules (unit-tested): when the last wave is clear, when the LAST ONES cue shows,
 * when the safety valve opens, the drum roll's pace, and how a lingering creature is turned back.
 */

import type { Bounds, Motion } from '../behaviours';
import { BOSS_EARNED_ON, EARNED } from './earned.data';

/** What the last wave's clear reads. */
export interface LastWaveView {
  /** Everything has been thrown (or the clock has stopped the throwing). */
  readonly out: boolean;
  /** Live creatures on the field (not the boss, not the band). */
  readonly alive: number;
  /** ms since the last throw. */
  readonly sinceMs: number;
  readonly settleMs: number;
}

/** Whether the earned rule runs in this wave. */
export function earnedOn(lastWave: boolean, on: boolean = BOSS_EARNED_ON): boolean {
  return on && lastWave;
}

/** The last wave is over only when everything is out and the field is empty: never with a creature left. */
export function lastWaveClear(v: LastWaveView): boolean {
  return v.out && v.alive === 0 && v.sinceMs >= v.settleMs;
}

/** Whether the boss may come: never while a creature is live. */
export function bossMayCome(alive: number): boolean {
  return alive === 0;
}

/** Whether LAST ONES shows: everything out, a few left, none of them special (a set piece, a sub-boss). */
export function lastOnesShown(out: boolean, left: number, special: number): boolean {
  return out && left > 0 && left <= EARNED.lastOnesAt && special === 0;
}

/** Whether the safety valve is open: creatures left `msSinceOut` after the last throw. */
export function valveOpen(msSinceOut: number, left: number): boolean {
  return left > 0 && msSinceOut >= EARNED.valveMs;
}

/** The valve pops one creature every `valveGapMs`: how many are due after `ms` in the valve. */
export function valveDue(msInValve: number, popped: number): number {
  return Math.max(0, Math.floor(msInValve / EARNED.valveGapMs) + 1 - popped);
}

/** The drum roll's gap with `left` creatures left (tighter as it nears the last). */
export function rollGapMs(left: number): number {
  const k = Math.max(
    0,
    Math.min(1, (EARNED.lastOnesAt - left) / Math.max(1, EARNED.lastOnesAt - 1)),
  );
  return Math.round(EARNED.rollSlowMs + (EARNED.rollFastMs - EARNED.rollSlowMs) * k);
}

/** Where the `n` pips stand, centred on `cx`. */
export function pipXs(n: number, cx: number): number[] {
  return Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * EARNED.pipGap);
}

/**
 * Keeps a lingering creature on the field (mutates `m`): it never runs out of life, one that had turned
 * to leave comes back, and one nearing an edge moving outward is turned round. True if it was steered.
 */
export function steerBack(m: Motion, b: Bounds, size: number): boolean {
  m.life = Infinity;
  if (m.age > EARNED.ageCapS) m.age -= EARNED.ageBackS;
  if (!m.entered) return false;
  let steered = false;
  const midX = (b.left + b.right) / 2;
  if (m.leaving) {
    m.leaving = false;
    m.dir = m.x > midX ? -1 : 1;
    m.vx = m.dir * EARNED.returnSpeed;
    m.vy = 0;
    m.cy = Math.max(b.top + size, Math.min(b.bottom - size, m.y));
    steered = true;
  }
  const pad = EARNED.edgePx + size / 2;
  if ((m.x < b.left + pad && m.vx < 0) || (m.x > b.right - pad && m.vx > 0)) {
    m.vx = -m.vx;
    m.dir = m.vx > 0 ? 1 : -1;
    steered = true;
  }
  if ((m.y < b.top + pad && m.vy < 0) || (m.y > b.bottom - pad && m.vy > 0)) {
    m.vy = -m.vy;
    steered = true;
  }
  // The ones that ride a centre line (rise, sway) are kept by it.
  m.cx = Math.max(b.left + pad, Math.min(b.right - pad, m.cx));
  return steered;
}
