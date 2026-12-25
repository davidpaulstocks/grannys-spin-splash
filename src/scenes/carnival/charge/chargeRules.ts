/**
 * The charged blast as pure rules (no Phaser, unit-tested): how pressure builds while a pull is held
 * still, what a release of a given charge does (a plain throw, a bigger pop, a fan, the full geyser),
 * which things a blast reaches and in what order, what each pop pays, and the cost model that keeps it
 * from trivialising the game.
 */

import { goldMultiplier } from '../carnivalRules';
import { BLAST, BLAST_PAY, CHARGE, PLAY_MODEL } from './charge.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * The pressure in one pull. A pull is fed every frame it is held and drawn past the band's minimum;
 * pressure starts once it has stayed within `slopPx` for `stillMs`, then rises to 1 over `fillMs`.
 * Once pressure has started, small aim corrections keep it. A pull let go of, or slackened below the
 * minimum, starts again from nothing. After a blast nothing builds until the cool-down is over.
 */
export class ChargeMeter {
  private _still: Pt | null = null;
  private _stillAt = 0;
  private _chargeAt: number | null = null;
  private _share = 0;
  private _coolUntil = -Infinity;
  private _coolFrom = -Infinity;

  /** The share of a full charge now (0 to 1). */
  get share(): number {
    return this._share;
  }

  /** Pressure has started building in this pull. */
  get building(): boolean {
    return this._chargeAt !== null;
  }

  /** How long the pull has been held still so far, ms (0 while moving or cooling). */
  stillFor(now: number): number {
    return this._still ? now - this._stillAt : 0;
  }

  /** One held frame at `now`: the finger at `p`, the pull past its minimum (`active`). Returns the share. */
  feed(now: number, p: Pt, active: boolean, allowed = true): number {
    if (!active || !allowed || now < this._coolUntil) {
      this.reset();
      return 0;
    }
    if (this._chargeAt === null) {
      if (!this._still || Math.hypot(p.x - this._still.x, p.y - this._still.y) > CHARGE.slopPx) {
        this._still = p;
        this._stillAt = now;
      }
      if (now - this._stillAt >= CHARGE.stillMs) this._chargeAt = now;
    }
    this._share = this._chargeAt === null ? 0 : clamp01((now - this._chargeAt) / CHARGE.fillMs);
    return this._share;
  }

  /** The pull is let go at `now`: the share it carried (a blast starts the cool-down; a plain throw does not). */
  release(now: number): number {
    const s = this._share >= CHARGE.minShare ? this._share : 0;
    if (s > 0) {
      this._coolFrom = now;
      this._coolUntil = now + CHARGE.cooldownMs;
    }
    this.reset();
    return s;
  }

  /** Forgets the pull (no cool-down). */
  reset(): void {
    this._still = null;
    this._chargeAt = null;
    this._share = 0;
  }

  /** The pump-back after a blast: 0 just fired, 1 ready (also 1 when no blast was fired). */
  cooldown(now: number): number {
    if (now >= this._coolUntil) return 1;
    return clamp01((now - this._coolFrom) / CHARGE.cooldownMs);
  }
}

/** What a release does. */
export interface BlastShape {
  readonly share: number;
  /** The full geyser (flash, hit-stop, stamp). */
  readonly full: boolean;
  /** Along the aim from the muzzle, px. */
  readonly length: number;
  /** Half its width at the muzzle and at its far end, px. */
  readonly halfBase: number;
  readonly halfEnd: number;
  /** The splash round its far end, px. */
  readonly popRadius: number;
  /** Streaks drawn (0: one solid sheet). */
  readonly streaks: number;
  /** The share of an open boss's health it takes. */
  readonly bossShare: number;
}

/**
 * The shape of a release of `share`, aimed `aimDist` px from a muzzle `rise` px under the top of the
 * screen on a screen `width` x `height`; null for a plain throw. It grows smoothly with the share: a
 * longer reach, a wider end, a bigger splash, more streaks, so holding longer is always better.
 */
export function blastShape(
  share: number,
  aimDist: number,
  rise: number,
  width: number,
  height: number,
): BlastShape | null {
  if (share < CHARGE.minShare) return null;
  const full = share >= CHARGE.fullShare;
  const k = clamp01((share - CHARGE.minShare) / (1 - CHARGE.minShare));
  const fullLength = Math.max(rise, 1) + height * BLAST.overreach;
  const length = full ? fullLength : lerp(Math.max(60, aimDist), fullLength, k * k);
  const popRadius =
    BLAST.bombRadiusPx * (1 + (BLAST.popRadiusMul - 1) * clamp01(share / BLAST.popFullShare));
  const fullHalfEnd = (width * BLAST.topWidthShare * 0.5 * length) / Math.max(rise, 1);
  const halfEnd = full ? fullHalfEnd : lerp(popRadius * 0.6, fullHalfEnd, k * k);
  const halfBase = lerp(BLAST.bombRadiusPx * 0.5, BLAST.baseHalfPx, k);
  const steps = Math.round(clamp01((share - BLAST.streakFrom) / BLAST.streakSpan) * 2);
  return {
    share,
    full,
    length,
    halfBase,
    halfEnd,
    popRadius,
    streaks: full ? 0 : 1 + 2 * steps,
    bossShare: BLAST.bossShare * (full ? 1 : share),
  };
}

/** How far along a blast fired from `m` at `angle` the circle (x, y, r) is reached (px), or null when it is outside it. */
export function reachAlong(
  x: number,
  y: number,
  r: number,
  m: Pt,
  angle: number,
  s: BlastShape,
): number | null {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const dx = x - m.x;
  const dy = y - m.y;
  const t = dx * ux + dy * uy;
  const ex = m.x + ux * s.length;
  const ey = m.y + uy * s.length;
  if (Math.hypot(x - ex, y - ey) <= s.popRadius + r) return Math.min(Math.max(0, t), s.length);
  if (t < -r || t > s.length + r) return null;
  const lat = Math.abs(dx * uy - dy * ux);
  const half = lerp(s.halfBase, s.halfEnd, clamp01(t / s.length));
  return lat <= half + r ? Math.max(0, t) : null;
}

/** Something a blast may pop: where it is, how big, and its id. */
export interface Poppable {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly id: number;
}

/** The things a blast reaches, nearest first, at most `max`, each with when it pops (ms after the release). */
export function pickPops<T extends Poppable>(
  things: readonly T[],
  m: Pt,
  angle: number,
  s: BlastShape,
  max: number,
): { thing: T; at: number; delayMs: number }[] {
  const hit: { thing: T; at: number; delayMs: number }[] = [];
  for (const thing of things) {
    const at = reachAlong(thing.x, thing.y, thing.r, m, angle, s);
    if (at === null) continue;
    hit.push({ thing, at, delayMs: BLAST.sweepLeadMs + (BLAST.sweepMs * at) / s.length });
  }
  hit.sort((a, b) => a.at - b.at);
  return hit.slice(0, Math.max(0, max));
}

/** The share of its pay the `i`th pop of a blast (0 first) is paid. */
export function popPayScale(i: number): number {
  return i < BLAST_PAY.fullPayPops ? 1 : BLAST_PAY.tailPayScale;
}

/** The chain after a blast that began at `before` and made `pops` (it grows by at most `chainAddMax`). */
export function chainAfter(before: number, pops: number): number {
  return before + Math.min(pops, BLAST.chainAddMax);
}

/** Pay (in units of one plain pop's gold) of `pops` normal pops starting on chain `chain`. */
export function normalPay(pops: number, chain: number): number {
  let sum = 0;
  const whole = Math.floor(pops);
  for (let i = 0; i < whole; i++) sum += goldMultiplier(chain + i);
  return sum + (pops - whole) * goldMultiplier(chain + whole);
}

/** Pay (same units) of a blast making `pops` pops starting on chain `chain`. */
export function blastPay(pops: number, chain: number): number {
  let sum = 0;
  for (let i = 0; i < pops; i++) sum += goldMultiplier(chain + i) * popPayScale(i);
  return sum;
}

/** One charge cycle's length, s: the hold to FULL (after the still beat) and the pump-back. */
export function cycleSeconds(): number {
  return (CHARGE.stillMs + CHARGE.fillMs + CHARGE.cooldownMs) / 1000;
}

/** Blast pay per perfect cycle against normal chain play's pay over the same time (the model in `PLAY_MODEL`). */
export function blastAdvantage(pops: number = PLAY_MODEL.blastPops): number {
  const normal = normalPay(PLAY_MODEL.normalPopsPerS * cycleSeconds(), PLAY_MODEL.steadyChain);
  return blastPay(pops, PLAY_MODEL.steadyChain) / normal;
}
