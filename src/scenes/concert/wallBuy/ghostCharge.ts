/** The ghost seat's charge (pure, no Phaser): water on it fills a ring that buys the musician; it drains when the water stops. */

import {
  GHOST_BUY_MS,
  GHOST_DECAY_RATE,
  GHOST_HOLD_MS,
  GHOST_HIT_PAD,
  GHOST_REACH_PAD,
} from './ghostCharge.data';

/** Water held on the ghost, ms of stream, and how long since the last of it landed. */
export interface GhostCharge {
  readonly ms: number;
  readonly idleMs: number;
}

export const EMPTY_CHARGE: GhostCharge = { ms: 0, idleMs: 0 };

/** The charge after `ms` more water lands (capped at the buying amount). */
export function addWater(c: GhostCharge, ms: number, buyMs: number = GHOST_BUY_MS): GhostCharge {
  return { ms: Math.min(buyMs, c.ms + ms), idleMs: 0 };
}

/** The charge after `dtMs` of time: it holds for a moment, then drains. */
export function stepCharge(c: GhostCharge, dtMs: number): GhostCharge {
  if (c.ms <= 0) return EMPTY_CHARGE;
  const idle = c.idleMs + dtMs;
  const drained =
    (Math.max(0, idle - GHOST_HOLD_MS) - Math.max(0, c.idleMs - GHOST_HOLD_MS)) * GHOST_DECAY_RATE;
  return { ms: Math.max(0, c.ms - drained), idleMs: idle };
}

/** How full the ring is, 0 to 1. */
export function chargeShare(c: GhostCharge, buyMs: number = GHOST_BUY_MS): number {
  return Math.min(1, c.ms / buyMs);
}

/** True once enough water has landed to buy the seat. */
export function isCharged(c: GhostCharge, buyMs: number = GHOST_BUY_MS): boolean {
  return c.ms >= buyMs;
}

/** The ring's step (0 to `steps`) for a charge share. */
export function chargeStep(share: number, steps: number): number {
  return Math.min(steps, Math.max(0, Math.floor(share * steps)));
}

/** Where the ghost stands. */
export interface GhostTarget {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

function within(at: { x: number; y: number }, t: GhostTarget, pad: number): boolean {
  return Math.hypot(at.x - t.x, at.y - t.y) <= t.radius + pad;
}

/** A shot at `at` lands on the ghost. */
export function shotLands(at: { x: number; y: number }, t: GhostTarget): boolean {
  return within(at, t, GHOST_HIT_PAD);
}

/** The aim (or a press) at `at` is on or near the ghost. */
export function aimIsNear(at: { x: number; y: number }, t: GhostTarget): boolean {
  return within(at, t, GHOST_REACH_PAD);
}

/** What water on the ghost does: it charges toward a purchase, or (short of coins) only wobbles. */
export function reactionFor(affordable: boolean): 'charge' | 'short' {
  return affordable ? 'charge' : 'short';
}
