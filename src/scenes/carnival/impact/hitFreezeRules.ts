/**
 * Who may stop the world on a hit, and for how long (the owner: "it can feel a bit laggy when you fire
 * a projectile and it hits one of the enemies lower down the screen, pauses a moment, and then
 * continues to hit others"). Every hit used to take a hit-stop of its own (40 to 110 ms, a kill's
 * forced past the gap), and a freeze stops the bombs too, so a bomb passing through a column, a
 * flung body knocking the next one and every link of a Chain Splash each stood still at every
 * creature (`docs/CARNIVAL_STUTTER_2026-12-23.md`). Now an ordinary hit never freezes (the target's
 * own squash and flash carry it); only the last hit of a shot that ends there, and only a big one (a
 * kill, a send-off, a boss's weak point, a drench, a solo), may hold the world, for at most
 * `HIT_FREEZE.maxMs`, never on a phone, never while already frozen and never within `gapMs` of the
 * last. Set pieces (the cage's crack, a boss's defeat, a knock-out) keep their own holds. Pure (no
 * Phaser): `hitFreeze.ts` asks it with the session's own `lowFeel()`.
 */

import { HOLD_MS } from '../onebomb/onebomb.weight.data';
import { oneBombNow, oneOr } from '../onebomb/onebombRules';

export const HIT_FREEZE = {
  /** The longest a hit may hold the world, ms. */
  maxMs: 40,
  /** No second hit freeze within this long of the last, ms. */
  gapMs: 400,
} as const;

/**
 * Where the hit being handled sits in a shot: `last` the bomb ends here, `on` it flies on (it pierces
 * or ricochets), `none` it is no player's bomb at all (a Chain Splash ripple, a flung body's knock,
 * a timed extra).
 */
export type ShotPlace = 'none' | 'on' | 'last';

export interface FreezeAsk {
  /** The hold the hit would like, ms (0 or less: none). */
  readonly ms: number;
  readonly place: ShotPlace;
  /** A slow phone: no hit freezes at all. */
  readonly low: boolean;
  /** Since the last hit freeze, ms. */
  readonly sinceLastMs: number;
  /** What is left of a hold already running, ms. */
  readonly frozenMs: number;
}

/** The hold granted to a big hit, ms (pure): 0 unless it ends a shot, on a desk, with the world running and none lately. */
export function hitFreezeMs(a: FreezeAsk): number {
  if (a.ms <= 0 || (a.low && !oneBombNow()) || a.place !== 'last') return 0;
  if (a.frozenMs > 0 || a.sinceLastMs < HIT_FREEZE.gapMs) return 0;
  return Math.min(a.ms, oneOr<number>(HIT_FREEZE.maxMs, HOLD_MS));
}

let place: ShotPlace = 'none';

/** Runs `fn` (a bomb's hit being handled) with its place in the shot known to every freeze asked for inside it. */
export function withShot<T>(at: ShotPlace, fn: () => T): T {
  const was = place;
  place = at;
  try {
    return fn();
  } finally {
    place = was;
  }
}

/** Where the hit being handled sits in its shot. */
export function shotPlace(): ShotPlace {
  return place;
}

/** A bomb's place after this hit: it flies on while it can still pierce or ricochet. */
export function placeOf(bolt: { readonly pierce: number; readonly ricochets: number }): ShotPlace {
  return bolt.pierce > 0 || bolt.ricochets > 0 ? 'on' : 'last';
}

export interface FreezeClock {
  freezeMs: number;
  lastFreezeAt: number;
}

/** A big hit asks to hold the world for `ms` at `nowMs` (the scene's clock); granted by `hitFreezeMs`. */
export function askHitFreezeOn(s: FreezeClock, ms: number, nowMs: number, low: boolean): void {
  const got = hitFreezeMs({
    ms,
    place,
    low,
    sinceLastMs: nowMs - s.lastFreezeAt,
    frozenMs: s.freezeMs,
  });
  if (got <= 0) return;
  s.lastFreezeAt = nowMs;
  s.freezeMs = got;
}

/** A perfect's beat of slow motion would slow a bomb that flies on: it is only taken where the shot ends. */
export function slowMoAllowed(): boolean {
  return place !== 'on';
}
