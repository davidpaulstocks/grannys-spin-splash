/** The reload after each throw and the boss's guard windows (pure, unit-tested). */

import type { LauncherId } from '../launchers/launcher.types';
import { GUARD, RELOAD_BUFFER_MS, RELOAD_MS } from './skill.data';

/** The reload after a throw by launcher engine `id`, ms. */
export function reloadMsFor(id: LauncherId): number {
  return RELOAD_MS[id] ?? RELOAD_MS.bomb;
}

/** What a press at `now` does when the pouch is full again at `readyAt`: throws, waits for the pouch (kept), or is ignored. */
export type PressFate = 'throw' | 'buffer' | 'ignore';

export function pressFate(now: number, readyAt: number, bufferMs = RELOAD_BUFFER_MS): PressFate {
  if (now >= readyAt) return 'throw';
  return readyAt - now <= bufferMs ? 'buffer' : 'ignore';
}

/** How full the pouch is `now` (0 just thrown to 1 ready) for a reload of `ms` that ends at `readyAt`. */
export function reloadShare(now: number, readyAt: number, ms: number): number {
  if (ms <= 0 || now >= readyAt) return 1;
  return Math.max(0, Math.min(1, 1 - (readyAt - now) / ms));
}

/** How long the boss at journey place `index` keeps his weak point open after an attack, ms. */
export function openMsFor(index: number): number {
  return GUARD.openMsFirst[index] ?? GUARD.openMs;
}

/**
 * The guard over a fight's clock: open until his first wind-up, covered through each wind-up, open
 * for `openMs` after each attack leaves, covered again until the next window.
 */
export interface GuardState {
  /** His weak point is open until this fight time, ms. */
  readonly openUntil: number;
}

/** A fight (or a retried phase) whose first wind-up starts at `firstAt`: he is open until then. */
export function guardReset(firstAt: number): GuardState {
  return { openUntil: firstAt };
}

/** He winds up at `ms`: the guard goes up. */
export function guardWindup(g: GuardState, ms: number): GuardState {
  return { openUntil: Math.min(g.openUntil, ms) };
}

/** His attack left at `ms`: the weak point is open for `openMs`. */
export function guardThrown(_g: GuardState, ms: number, openMs: number): GuardState {
  return { openUntil: ms + openMs };
}

export function guardOpen(g: GuardState, ms: number): boolean {
  return ms < g.openUntil;
}

/** The guard as world number `world` (1-based) plays it: the first worlds never cover the weak point. */
export function guardOpenIn(g: GuardState, ms: number, world: number): boolean {
  return world <= GUARD.alwaysOpenUpTo || guardOpen(g, ms);
}
