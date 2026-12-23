/**
 * The road's beats as pure rules (unit-tested): where the road ahead is inside the end-of-place
 * moment, and where the welcome back is (its own short clock, which a press skips to the dive).
 */

import { AHEAD_BEATS, WELCOME } from './progress.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);
const smoothOut = (k: number): number => 1 - (1 - k) * (1 - k);

/** A pop: past full size and back to exactly 1 (0 at 0). */
export function popIn(k: number): number {
  const c = clamp01(k);
  if (c >= 1) return 1;
  const peak = 0.6;
  return c < peak ? (c / peak) * 1.18 : 1.18 - 0.18 * ((c - peak) / (1 - peak));
}

/** The road ahead at one moment: every value runs 0 to 1. */
export interface AheadFrame {
  readonly in: number;
  readonly tag: number;
  readonly bus: number;
  readonly reveal: number;
  readonly out: number;
}

/** The road ahead `tMs` into the moment whose dive starts at `diveAtMs`; a skipped moment has it all done. */
export function aheadFrame(tMs: number, diveAtMs: number, skipped: boolean): AheadFrame {
  const b = AHEAD_BEATS;
  const span = (from: number, ms: number): number => (skipped ? 1 : clamp01((tMs - from) / ms));
  return {
    in: popIn(span(b.inAtMs, b.inMs)),
    tag: popIn(span(b.tagAtMs, b.tagMs)),
    bus: smooth(span(b.busAtMs, b.busMs)),
    reveal: smoothOut(span(b.busAtMs + b.busMs, b.revealMs)),
    out: clamp01((tMs - diveAtMs) / b.outMs),
  };
}

/** Which shadow further on glints at `tMs` (one at a time, in turn), or -1 before the bus has arrived. */
export function glintAt(tMs: number, count: number): number {
  const from = AHEAD_BEATS.busAtMs + AHEAD_BEATS.busMs;
  if (count <= 0 || tMs < from) return -1;
  return Math.floor((tMs - from) / AHEAD_BEATS.glintEveryMs) % count;
}

/** The welcome back's clock: `t` ms in; a skip moves the dive to now and shortens it. */
export interface WelcomeClock {
  t: number;
  diveAtMs: number;
  diveMs: number;
  skipped: boolean;
}

export function newWelcomeClock(): WelcomeClock {
  return { t: 0, diveAtMs: WELCOME.diveAtMs, diveMs: WELCOME.diveMs, skipped: false };
}

/** A press: from the guard on, and before the dive, it skips to a short dive. Returns whether it did. */
export function skipWelcome(c: WelcomeClock): boolean {
  if (c.skipped || c.t < WELCOME.skipGuardMs || c.t >= c.diveAtMs) return false;
  c.skipped = true;
  c.diveAtMs = c.t;
  c.diveMs = WELCOME.skipDiveMs;
  return true;
}

/** The welcome back at one moment. */
export interface WelcomeFrame {
  readonly cardIn: number;
  readonly bus: number;
  readonly dive: number;
  /** The world's dimming (1 full, 0 none). */
  readonly dim: number;
  readonly done: boolean;
}

export function welcomeFrame(c: WelcomeClock): WelcomeFrame {
  const t = c.t;
  const dive = clamp01((t - c.diveAtMs) / c.diveMs);
  return {
    cardIn: smoothOut(clamp01(t / WELCOME.inMs)),
    bus: c.skipped ? 1 : smooth(clamp01((t - WELCOME.busAtMs) / WELCOME.busMs)),
    dive,
    dim: Math.min(1, t / WELCOME.inMs) * (1 - dive),
    done: t >= c.diveAtMs + c.diveMs,
  };
}
