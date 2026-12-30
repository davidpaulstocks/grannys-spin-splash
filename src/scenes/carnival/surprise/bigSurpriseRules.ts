/**
 * Big surprises as pure rules (no Phaser, unit-tested): when one is due in a wave, who comes, how the
 * bouncer hops and the blocker flaps across the screen, what a splash and the burst pay.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { seeded } from '../golden/goldenRules';
import {
  BIG_BLOCK,
  BIG_BOUNCE,
  BIG_PARAM,
  BIG_PAY,
  BIG_SCHEDULE as S,
  BIG_SURPRISE_ON,
} from './bigSurprise.data';
import type { BigEntry, BigRole } from './bigRoster.data';

export interface WaveFacts {
  /** The wave's number in the place's lap (1 is the first). */
  readonly inRound: number;
  /** A unique number for the wave (to deal each wave once). */
  readonly wave: number;
  /** Things thrown and the wave's quota. */
  readonly thrown: number;
  readonly quota: number;
  /** The wave is in its run phase. */
  readonly running: boolean;
  /** A first-ever player's Garden: nothing in the first wave. */
  readonly firstEverGarden: boolean;
}

/** The share of a wave thrown at which its first surprise is due, or null for none (wave one for a first-ever player). */
export function firstAt(w: WaveFacts): number | null {
  if (w.inRound <= 1) return w.firstEverGarden ? null : S.wave1At;
  if (w.inRound === 2) return S.wave2At;
  return S.laterAt;
}

/** Deals each wave's surprises once (seeded, so a place's rhythm repeats). */
export class BigClock {
  private readonly _rng: () => number;
  private _wave = -1;
  private _done = 0;
  private _second = false;
  private _openMs = 0;
  private _lastEnd = -Infinity;
  /** Starts so far (tests read it). */
  starts = 0;

  constructor(seed: number) {
    this._rng = seeded(seed);
  }

  /** Time of play, ms (stands still while anything blocks). */
  get openMs(): number {
    return this._openMs;
  }

  /** A surprise of ours ended now. */
  ended(): void {
    this._lastEnd = this._openMs;
  }

  /** `dt` ms passed; `open` when nothing blocks. True when one is due now. */
  step(dt: number, open: boolean, w: WaveFacts): boolean {
    if (open) this._openMs += Math.max(0, dt);
    if (w.wave !== this._wave) {
      this._wave = w.wave;
      this._done = 0;
      this._second = w.inRound >= 3 && this._rng() < S.secondChance;
    }
    if (!open || !w.running || w.quota <= 0) return false;
    if (this._openMs - this._lastEnd < S.apartMs) return false;
    const at = firstAt(w);
    if (at === null) return false;
    const share = w.thrown / w.quota;
    const want = this._done === 0 ? at : this._second && this._done === 1 ? S.secondAt : 2;
    return share >= want;
  }

  /** One came. */
  came(): void {
    this._done++;
    this.starts++;
  }

  /** A seeded number 0 to 1. */
  rnd(): number {
    return this._rng();
  }
}

/** The one to send next: a bouncer or a blocker by a seeded draw, never the one that came last. */
export function pickEntry(
  roster: readonly BigEntry[],
  rnd: () => number,
  lastFile: string | null,
): BigEntry | null {
  const pool = roster.filter((e) => e.file !== lastFile);
  const use = pool.length > 0 ? pool : roster;
  if (use.length === 0) return null;
  // A blocker is rarer than a bouncer (about one in four), unless it is all there is.
  const blocks = use.filter((e) => e.role === 'block');
  const bounces = use.filter((e) => e.role === 'bounce');
  const wantBlock = blocks.length > 0 && (bounces.length === 0 || rnd() < 0.28);
  const list = wantBlock ? blocks : bounces;
  return list[Math.floor(rnd() * list.length) % list.length] ?? null;
}

/** A whole number between `lo` and `hi` from a 0..1 draw. */
export const between = (range: readonly [number, number], r: number): number =>
  Math.round(range[0] + (range[1] - range[0]) * r);

/** Its width as a share of the view, from a 0..1 draw. */
export function widthShare(role: BigRole, portrait: boolean, r: number): number {
  const t = role === 'bounce' ? BIG_BOUNCE.widthShare : BIG_BLOCK.widthShare;
  const [lo, hi] = portrait ? t.portrait : t.landscape;
  return lo + (hi - lo) * r;
}

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly rot: number;
  /** Squash (1 is none). */
  readonly sy: number;
}

/** The area it moves in. */
export interface Arena {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export interface Track {
  readonly role: BigRole;
  /** +1 goes left to right. */
  readonly dir: 1 | -1;
  /** Half its drawn width, px (it enters and leaves this far off screen). */
  readonly half: number;
  readonly arena: Arena;
}

/** How far through its crossing it is (0 to 1; below 0 it has not come in, above 1 it is gone) at `ms`, less the time knocked back. */
export const progress = (role: BigRole, ms: number, knocked: number): number =>
  ms / (role === 'bounce' ? BIG_BOUNCE.crossMs : BIG_BLOCK.crossMs) - knocked;

/** Where it is at progress `u`, `ms` into the crossing (the ms only drives the flap). */
export function poseAt(t: Track, u: number, ms: number): Pose {
  const { left, right, top, bottom } = t.arena;
  const span = right - left + t.half * 2;
  const along = Math.max(0, Math.min(1, u));
  const x = t.dir > 0 ? left - t.half + span * along : right + t.half - span * along;
  const h = bottom - top;
  if (t.role === 'bounce') {
    const p = along * BIG_BOUNCE.hops;
    const k = Math.min(BIG_BOUNCE.hops - 1, Math.floor(p));
    const f = p - k;
    const floor = top + h * BIG_BOUNCE.floorShare - t.half * 0.8;
    const amp = (floor - top - t.half * 0.4) * BIG_BOUNCE.ampShare * (1 - BIG_BOUNCE.ampDecay * k);
    const squash = f < 0.12 || f > 0.9 ? 0.86 : 1;
    return {
      x,
      y: floor - 4 * f * (1 - f) * Math.max(0, amp),
      rot: t.dir * along * BIG_BOUNCE.turns * Math.PI * 2,
      sy: squash,
    };
  }
  const bob = Math.sin(along * Math.PI * 3) * h * BIG_BLOCK.bobShare;
  const flap = Math.sin((ms / BIG_BLOCK.flapMs) * Math.PI * 2) * BIG_BLOCK.flapRad;
  return {
    x,
    y: top + h * BIG_BLOCK.rowShare + bob,
    rot: flap,
    sy: 1 + Math.cos((ms / BIG_BLOCK.flapMs) * Math.PI * 2) * 0.06,
  };
}

/** Whether a point is under a blocker (an ellipse of half-width `a` and half-height `b` about its centre). */
export function covers(
  cx: number,
  cy: number,
  a: number,
  b: number,
  x: number,
  y: number,
): boolean {
  const dx = (x - cx) / Math.max(1, a);
  const dy = (y - cy) / Math.max(1, b);
  return dx * dx + dy * dy <= 1;
}

/** What `pops` plain pops are worth, from the field's base gold (`gold`, 0 to read the fallback). */
export function bigPay(gold: number, pops: number): number {
  const base = gold > 0 ? gold : BIG_PAY.fallbackGold;
  return Math.max(1, Math.round(base * pops));
}

/** The word shouted as it comes in. */
export function shoutFor(
  e: BigEntry,
  words: readonly string[],
  blockWords: readonly string[],
  r: number,
): string {
  if (e.shout) return e.shout;
  const list = e.role === 'block' ? blockWords : words;
  return list[Math.floor(r * list.length) % list.length] ?? 'WHOA!';
}

/** Whether the big surprises are on (the switch, and `?surprise=0` where test links work). */
export function bigOn(search: string = pageSearch(), links: boolean = TEST_LINKS_ENABLED): boolean {
  return BIG_SURPRISE_ON && !(links && new URLSearchParams(search).get(BIG_PARAM) === '0');
}
