/**
 * Golden creatures as pure rules (no Phaser, unit-tested): a seeded clock that says when the next one is
 * due, the moments it may never come in, the curve it swoops along, and the frenzy's pay, held to the
 * model in `golden.data.ts`.
 */

import { goldMultiplier } from '../carnivalRules';
import { normalPay } from '../charge/chargeRules';
import { PLAY_MODEL } from '../charge/charge.data';
import { FRENZY, FRENZY_MODEL, GOLDEN_LOOK, GOLDEN_SCHEDULE } from './golden.data';

/** A small seeded random source (mulberry32): the same seed always gives the same golden creatures. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number for a text (the place's id), so each place has its own golden rhythm. */
export function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Everything that keeps a golden creature away right now. */
export interface GoldenMoment {
  readonly playing: boolean;
  /** The first-ever player's opening (`first10`) is still running. */
  readonly opening: boolean;
  readonly boss: boolean;
  readonly cage: boolean;
  readonly levelBadge: boolean;
  readonly pick: boolean;
  readonly chest: boolean;
  /** The charge lesson's pack is on the field. */
  readonly lessonPack: boolean;
  /** The cold open, the win moment or anything else holding the stage. */
  readonly held: boolean;
  /** A golden creature is alive, or a frenzy is running. */
  readonly busy: boolean;
}

/** Whether a golden creature may come now. */
export function goldenAllowed(m: GoldenMoment): boolean {
  return (
    m.playing &&
    !m.opening &&
    !m.boss &&
    !m.cage &&
    !m.levelBadge &&
    !m.pick &&
    !m.chest &&
    !m.lessonPack &&
    !m.held &&
    !m.busy
  );
}

/** Whether a running frenzy must end at once (the boss or a big moment took the stage). */
export function frenzyMustEnd(m: GoldenMoment): boolean {
  return !m.playing || m.boss || m.cage || m.pick || m.chest || m.held;
}

/**
 * When golden creatures come, on a clock of open play only (it stands still while a moment blocks them,
 * so the first one after a boss never arrives the instant he falls). Seeded, so a place's rhythm is the
 * same every time.
 */
export class GoldenClock {
  private readonly _rng: () => number;
  private _due: number;
  private _open = 0;
  /** How many have come. */
  count = 0;

  constructor(seed: number) {
    this._rng = seeded(seed);
    this._due = GOLDEN_SCHEDULE.firstMs;
  }

  /** Open play so far, ms. */
  get openMs(): number {
    return this._open;
  }

  /** Ms of open play until the next is due (0 or less: due). */
  get leftMs(): number {
    return this._due - this._open;
  }

  /** `dt` ms passed; `open` when nothing blocks a golden creature. True when one should come now. */
  step(dt: number, open: boolean): boolean {
    if (!open) return false;
    this._open += Math.max(0, dt);
    return this._open >= this._due;
  }

  /** One came: the next is due after a seeded gap. */
  came(): void {
    this.count++;
    const { gapMinMs: lo, gapMaxMs: hi } = GOLDEN_SCHEDULE;
    this._due = this._open + lo + (hi - lo) * this._rng();
  }

  /** A frenzy ended: the next waits at least `afterFrenzyMs` more. */
  frenzyOver(): void {
    this._due = Math.max(this._due, this._open + GOLDEN_SCHEDULE.afterFrenzyMs);
  }

  /** A seeded number 0 to 1 (the path and which creature it copies). */
  next(): number {
    return this._rng();
  }
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The swoop: a quadratic curve across the play area, entering on one side and leaving on the other. */
export interface SwoopPath {
  readonly a: Pt;
  readonly c: Pt;
  readonly b: Pt;
  /** +1 crossing left to right. */
  readonly dir: 1 | -1;
}

/** A swoop across a play area from `left` to `right`, `top` to `bottom` (px), from seeded numbers `r1`..`r3`. */
export function swoopPath(
  left: number,
  right: number,
  top: number,
  bottom: number,
  r1: number,
  r2: number,
  r3: number,
): SwoopPath {
  const h = bottom - top;
  const y0 = top + h * GOLDEN_LOOK.topShare;
  const y1 = top + h * GOLDEN_LOOK.bottomShare;
  const dir: 1 | -1 = r1 < 0.5 ? 1 : -1;
  const margin = GOLDEN_LOOK.heightPx;
  const ya = y0 + (y1 - y0) * r2;
  const yb = y0 + (y1 - y0) * (1 - r2 * 0.6 - 0.2 * r3);
  // It dips down toward the launcher in the middle (or rises, if it entered low): always a clear bow.
  const mid = (ya + yb) / 2;
  const bow = h * GOLDEN_LOOK.bow * (mid < (y0 + y1) / 2 ? 1 : -1);
  const xa = dir > 0 ? left - margin : right + margin;
  const xb = dir > 0 ? right + margin : left - margin;
  const cy = Math.max(y0, Math.min(y1 + h * 0.1, mid + bow * 2));
  return { a: { x: xa, y: ya }, c: { x: (xa + xb) / 2, y: cy }, b: { x: xb, y: yb }, dir };
}

/** Where on path `p` it is at `t` (0 to 1), with its bob. */
export function swoopAt(p: SwoopPath, t: number): Pt {
  const u = 1 - t;
  const bob = Math.sin(t * Math.PI * 2 * GOLDEN_LOOK.bobWaves) * GOLDEN_LOOK.bobPx;
  return {
    x: u * u * p.a.x + 2 * u * t * p.c.x + t * t * p.b.x,
    y: u * u * p.a.y + 2 * u * t * p.c.y + t * t * p.b.y + bob,
  };
}

/** Its progress at `ms` into the crossing: quick in and out, a touch slower in the middle where it can be hit. */
export function swoopT(ms: number): number {
  const k = Math.max(0, Math.min(1, ms / GOLDEN_LOOK.crossMs));
  return k + Math.sin(k * Math.PI * 2) * 0.06;
}

/** The share of its pay the `n`th blast pop of a frenzy (0 first) is paid. */
export function frenzyPopScale(n: number): number {
  return n < FRENZY.paidPops ? FRENZY.popPayScale : FRENZY.tailPayScale;
}

/** The links a frenzy throw's blast adds to the chain when `n` of the frenzy's blast pops came before it. */
export function frenzyChainAdd(n: number): number {
  return n < FRENZY.paidPops ? 1 : 0;
}

/**
 * Pay over one frenzy in the model's worst case (units of one plain pop at chain 0): a child throwing as
 * fast as the reload allows, every blast hitting its full `popsPerThrow`, each throw adding one link to
 * the chain while its pops are still paid (a frenzy blast grows it by one, and past the paid pops not
 * at all), plus the plain bombs' own pops at full pay.
 */
export function frenzyPay(throwsPerS: number = FRENZY_MODEL.throwsPerS): number {
  const seconds = FRENZY.ms / 1000;
  const throws = Math.floor(throwsPerS * seconds);
  let chain = PLAY_MODEL.steadyChain;
  let n = 0;
  let sum = 0;
  for (let i = 0; i < throws; i++) {
    // Each pop lands on the chain the ones before it built; then the chain is held to its one link.
    const add = frenzyChainAdd(n);
    for (let k = 0; k < FRENZY.popsPerThrow; k++)
      sum += goldMultiplier(chain + k) * frenzyPopScale(n++);
    chain += add;
  }
  const bombs = FRENZY_MODEL.bombPopsPerS * seconds;
  return sum + bombs * goldMultiplier(chain);
}

/** The frenzy's worst-case pay against normal chain play over the same time. */
export function frenzyAdvantage(throwsPerS: number = FRENZY_MODEL.throwsPerS): number {
  const seconds = FRENZY.ms / 1000;
  return (
    frenzyPay(throwsPerS) / normalPay(PLAY_MODEL.normalPopsPerS * seconds, PLAY_MODEL.steadyChain)
  );
}
