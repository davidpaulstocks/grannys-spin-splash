/** The clear look's sums (pure, unit-tested): when he is dazed, when to call the shot in, where the stars go, how the bubble holds, which landings are marked. */

import type { FlightSpec, Pt } from '../ammo/ammo.types';
import { leadS, warningsNow, type WarnInput, type WarnNow } from '../ammo/warnRules';
import { nearlyBeaten } from '../jeopardy/mercy/mercyRules';
import { BUBBLE, CHANCE, DAZE, MARK } from './bossClear.data';

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** What the fight says of him this frame. */
export interface BossNow {
  readonly share: number;
  readonly fighting: boolean;
  /** Winding up a throw: a threat, so not dazed. */
  readonly winding: boolean;
  /** Making his stand (in the bubble, or behind his henchmen): nothing hurts him. */
  readonly standing: boolean;
  /** His weak point is uncovered, and it has been covered before in this fight (so being open means something). */
  readonly open: boolean;
  readonly guards: boolean;
}

/** He is nearly beaten and doing nothing about it. */
export const dazed = (b: BossNow): boolean =>
  nearlyBeaten(b.share, b.fighting) && !b.winding && !b.standing;

/** The next shot counts: he is dazed, or his guard has just come down. */
export const chance = (b: BossNow): boolean =>
  b.fighting && b.open && !b.winding && !b.standing && (b.guards || dazed(b));

/** One star of `n` at `t` seconds: across and down from the orbit's middle (in half-widths), 0 far to 1 near, and how wide it is seen as it spins. */
export function starAt(
  i: number,
  n: number,
  t: number,
): { x: number; y: number; near: number; wide: number } {
  const a = t * TAU * DAZE.turnHz + (i / n) * TAU;
  const s = Math.sin(a);
  return {
    x: Math.cos(a),
    y: s * DAZE.flat,
    near: (s + 1) / 2,
    wide: 0.45 + 0.55 * Math.abs(Math.cos(t * TAU * DAZE.spinHz + i * 1.7)),
  };
}

/** The middle of the stars' orbit over a weak point `w` of a villain `size` big whose middle is at `y`, kept under `top`. */
export function orbitAt(
  w: { x: number; y: number; r: number },
  y: number,
  size: number,
  top: number,
): { x: number; y: number } {
  const up = Math.max(w.r * DAZE.liftR, size * DAZE.liftShare);
  return {
    x: w.x,
    y: Math.max(top + DAZE.underBarPx, Math.min(w.y - up, y - size * DAZE.headShare)),
  };
}

/** Closing ring `i` of `n` at `t` seconds: its size in weak-point radii and how strong it is. */
export function chanceRing(i: number, n: number, t: number): { r: number; alpha: number } {
  const k = (((t / CHANCE.periodS + i / n) % 1) + 1) % 1;
  const fall = 1 - (1 - k) ** 2;
  return {
    r: CHANCE.from + (CHANCE.to - CHANCE.from) * fall,
    alpha: CHANCE.alpha * Math.min(1, k * 3) * Math.min(1, (1 - k) * 5),
  };
}

export interface BubbleNow {
  readonly sx: number;
  readonly sy: number;
  readonly alpha: number;
}

/** The bubble `ms` after it formed, `hitS` s after its last hit (Infinity: none), `left` of `total` throws to go. */
export function bubbleAt(ms: number, hitS: number, left: number, total: number): BubbleNow {
  const k = clamp01(ms / BUBBLE.inMs);
  // Out past its size and back, as a bubble settles.
  const grown = 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
  const w =
    BUBBLE.wobble * Math.exp(-hitS * BUBBLE.settlePerS) * Math.cos(hitS * TAU * BUBBLE.wobbleHz);
  const b = BUBBLE.breathe * Math.sin((ms / 1000) * 3.1);
  const whole = total > 0 ? clamp01(left / total) : 0;
  return {
    sx: grown * (1 + (Number.isFinite(hitS) ? w : 0) + b),
    sy: grown * (1 - (Number.isFinite(hitS) ? w : 0) - b),
    alpha: k * (BUBBLE.thinTo + (1 - BUBBLE.thinTo) * whole),
  };
}

/** The bubble `ms` after it burst. */
export function bubblePop(ms: number): BubbleNow & { done: boolean } {
  const k = clamp01(ms / BUBBLE.popMs);
  const s = 1 + BUBBLE.popGrow * (1 - (1 - k) ** 2);
  return { sx: s, sy: s, alpha: (1 - k) ** 1.5, done: k >= 1 };
}

/** Where a flight's mark lies: on the floor in front of the launcher, on the missile's way to Granny's hands. */
export const markSpot = (f: FlightSpec): Pt => ({
  x: f.entry.x + (f.to.x - f.entry.x) * MARK.along,
  y: f.entry.y + (f.to.y - f.entry.y) * MARK.along,
});

/** A mark with `left` s to the impact: how full it is (whole as the missile reaches it) and how strong. */
export function markAt(f: FlightSpec, left: number): { fill: number; alpha: number } {
  const lead = leadS(f);
  // The missile is over the mark a little into its charge; from there the mark lets go.
  const over = f.diveS * (1 - MARK.along);
  const fill = clamp01((lead - left) / Math.max(1e-6, lead - over));
  const going = left < over ? clamp01(left / Math.max(1e-6, over)) : 1;
  return { fill, alpha: MARK.alpha * Math.min(1, fill / MARK.fadeShare) * going };
}

/** The landings to mark now, soonest first: a second one for the same spot adds nothing, so it waits its turn. */
export function marksNow(list: readonly WarnInput[], light = false): WarnNow[] {
  const out: WarnNow[] = [];
  for (const w of warningsNow(list, light)) {
    if (out.length >= MARK.cap) break;
    const f = list[w.index]?.flight;
    if (!f) continue;
    const at = markSpot(f);
    const near = out.some((o) => {
      const g = list[o.index]?.flight;
      const p = g && markSpot(g);
      return !!p && Math.hypot(p.x - at.x, p.y - at.y) < MARK.apartPx;
    });
    if (!near) out.push(w);
  }
  return out;
}
