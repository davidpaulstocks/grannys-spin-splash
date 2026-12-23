/**
 * The purse's pure rules (unit-tested in `tests/unit/purse.test.ts`): how money is written, how the
 * shown number follows the gold held and rolls down on a spend, which digits hop, how the bag bulges,
 * jiggles, trembles and shakes, and how the bar drains while it pays.
 */

import { formatCount } from '../../../utils/formatCount';
import { PURSE } from './purse.data';

/** Money as shown everywhere in the Carnival: never more than five characters ("950", "12.4K", "1.2M"). */
export function moneyText(value: number): string {
  return formatCount(Math.max(0, Math.floor(value)), PURSE.maxChars);
}

/** The shown number `dtMs` later, easing toward `target` (it snaps when within one). */
export function easeToward(shown: number, target: number, dtMs: number): number {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / PURSE.easeMs);
  const next = shown + (target - shown) * k;
  return Math.abs(target - next) < 1 ? target : next;
}

/** A smooth step, 0 to 1. */
function smooth(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** The number while it rolls down from `from` to `to`, `t` (0 to 1) of the way. */
export function rollDown(from: number, to: number, t: number): number {
  return Math.round(from + (to - from) * smooth(t));
}

/** The bar's fill while it drains from full to `fill` (the share left), `t` of the way. */
export function drainShare(fill: number, t: number): number {
  return 1 + (Math.min(1, Math.max(0, fill)) - 1) * smooth(t);
}

/** Which characters of `next` differ from `prev`, both read from their right ends (the units line up). */
export function changedChars(prev: string, next: string): boolean[] {
  const out: boolean[] = [];
  for (let i = 0; i < next.length; i++) {
    const j = prev.length - (next.length - i);
    out.push(j < 0 || prev[j] !== next[i]);
  }
  return out;
}

/** A digit's hop `ms` after it changed: up `hopPx` and back. */
export function hopAt(ms: number): number {
  if (!(ms >= 0) || ms >= PURSE.hopMs) return 0;
  return -PURSE.hopPx * Math.sin((ms / PURSE.hopMs) * Math.PI);
}

/** The bag's look: its scale either way and its turn. */
export interface BagLook {
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  /** Two coins peek out of its mouth. */
  readonly peek: boolean;
}

/**
 * The bag at `share` of the bar, `ageMs` into play, `sinceCoinMs` since a coin landed, at READY or not,
 * `pay` (0 to 1) of the way through paying (deflated in the middle).
 */
export function bagLook(
  share: number,
  ageMs: number,
  sinceCoinMs: number,
  ready: boolean,
  pay = -1,
): BagLook {
  const s = Math.min(1, Math.max(0, share));
  let sx = 1 + PURSE.bulgeW * s;
  let sy = 1 + PURSE.bulgeH * s;
  if (pay >= 0 && pay <= 1) {
    const d = 1 - (1 - PURSE.deflate) * Math.sin(Math.min(1, pay) * Math.PI);
    sx *= d;
    sy *= d;
  }
  if (sinceCoinMs >= 0 && sinceCoinMs < PURSE.jiggleMs) {
    const j = PURSE.jiggle * (1 - sinceCoinMs / PURSE.jiggleMs);
    sx *= 1 + j;
    sy *= 1 - j;
  }
  const t = ageMs / 1000;
  let rot = 0;
  if (ready) rot = PURSE.shake * Math.sin(t * PURSE.shakeHz * Math.PI * 2);
  else if (s >= PURSE.trembleFrom)
    rot = PURSE.tremble * Math.sin(t * PURSE.trembleHz * Math.PI * 2);
  return { sx, sy, rot, peek: ready || s >= PURSE.trembleFrom };
}

/** READY's shared pulse (the tag and the purse together), `ageMs` in. */
export function readyPulse(ageMs: number): number {
  return 1 + PURSE.readyPulse * Math.max(0, Math.sin((ageMs / 1000) * PURSE.readyHz * Math.PI * 2));
}
