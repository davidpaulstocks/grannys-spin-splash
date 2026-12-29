/** Pure rules of the Garden's life (unit-tested): where things drift, how birds behave, how big a splash is. */

import { SPLASH } from './life.data';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const TAU = Math.PI * 2;

/** A loose figure of eight about (cx, cy): x swings once and y twice for each turn. */
export function figureEight(
  t: number,
  periodS: number,
  phase: number,
  ax: number,
  ay: number,
): { x: number; y: number; dx: number } {
  const w = (t / periodS) * TAU + phase;
  return {
    x: Math.sin(w) * ax,
    y: Math.sin(2 * w) * ay * 0.5 + Math.sin(w * 0.37) * ay * 0.15,
    dx: Math.cos(w),
  };
}

/** A wing's openness 0.25..1 for a flap at `hz`. */
export function flap(t: number, hz: number, phase = 0): number {
  return 0.25 + 0.75 * Math.abs(Math.sin(t * hz * Math.PI + phase));
}

/** How big a splash is: more drops, more petals and a wider ring as the chain grows, and a bigger one still from `bigChain`. */
export function splashPlan(
  chain: number,
  low: boolean,
): { drops: number; petals: number; grass: number; scale: number; big: boolean } {
  const big = chain >= SPLASH.bigChain;
  const k = clamp(chain / SPLASH.bigChain, 0, 1);
  const drops = low
    ? SPLASH.dropsLow + (big ? 2 : 0)
    : Math.round(SPLASH.dropsMin + (SPLASH.dropsMax - SPLASH.dropsMin) * k);
  return {
    drops,
    petals: low ? SPLASH.petalsLow : big ? SPLASH.petalsBig : SPLASH.petals,
    grass: low ? SPLASH.grassLow : SPLASH.grass,
    scale: big ? SPLASH.bigScale : 1 + 0.25 * k,
    big,
  };
}

/** A hit `up` px over the lawn leaves a ring of this strength (0 when too high, in a view `tall` px high). */
export function ringStrength(up: number, tall: number): number {
  const k = clamp(up / (tall * SPLASH.ringReach), 0, 1);
  return (1 - k) * (1 - k);
}

export type BirdMode = 'perch' | 'flee' | 'away' | 'return';

export interface Bird {
  mode: BirdMode;
  /** Seconds in this mode. */
  t: number;
  /** Seconds to the next hop while perched. */
  hopIn: number;
  /** Seconds this mode lasts (flee, away, return). */
  len: number;
  /** -1 flies off left, 1 right. */
  dir: number;
}

/** Steps a bird: it perches and hops, flies off when `scared`, stays away a while, then flies back in. `rand` gives 0..1. */
export function stepBird(
  b: Bird,
  dt: number,
  scared: boolean,
  cfg: { fleeS: number; awayS: readonly number[]; returnS: number; hopS: readonly number[] },
  rand: () => number,
): void {
  b.t += dt;
  if (b.mode === 'perch') {
    b.hopIn -= dt;
    if (scared) {
      b.mode = 'flee';
      b.t = 0;
      b.len = cfg.fleeS;
    }
  } else if (b.t >= b.len) {
    if (b.mode === 'flee') {
      b.mode = 'away';
      b.len = (cfg.awayS[0] ?? 4) + rand() * ((cfg.awayS[1] ?? 7) - (cfg.awayS[0] ?? 4));
    } else if (b.mode === 'away') {
      b.mode = 'return';
      b.len = cfg.returnS;
    } else {
      b.mode = 'perch';
      b.hopIn = (cfg.hopS[0] ?? 2) + rand() * ((cfg.hopS[1] ?? 4) - (cfg.hopS[0] ?? 2));
    }
    b.t = 0;
  }
}

/** A hop's height 0..1 for the seconds since it began (0.28 s long). */
export function hop(since: number): number {
  const k = since / 0.28;
  return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI);
}

/** A flight's progress 0..1 and its arc for a bird `dir` toward (or from) the edge: x offset share of `reach`, y offset share of `rise`. */
export function flight(p: number, leaving: boolean): { x: number; y: number } {
  const q = leaving ? p : 1 - p;
  return { x: q * q, y: Math.sin(clamp(q, 0, 1) * Math.PI * 0.5) * 1.0 + q * 0.2 };
}

/** The bloom's strength (0..1) at `t` seconds: swells fast, holds, fades. */
export function bloomAt(t: number, len: number): number {
  if (t <= 0 || t >= len) return 0;
  const a = t / 0.25;
  const b = (len - t) / (len * 0.55);
  return Math.min(1, a, b);
}
