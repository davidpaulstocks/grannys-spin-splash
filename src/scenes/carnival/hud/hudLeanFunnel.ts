/**
 * The HUD arm's three event names, never invented elsewhere: `hud/lean/start` (a session dealt the lean
 * HUD; the rest of `carnival/run/start` are full) and `hud/lean-60/start`, `hud/full-60/start` (60 s of live
 * play in each arm). Each at most once a session.
 */

import * as poki from '../../../poki';
import { HUD_ALIVE_S, HUD_REPORTED } from './hudLean.data';
import type { HudArm } from './hudLeanRules';

const sent = new Set<string>();

function once(what: string): void {
  if (!HUD_REPORTED || sent.has(what)) return;
  sent.add(what);
  poki.measure('hud', what, 'start');
}

/** The session was dealt `arm`. */
export function hudDealt(arm: HudArm): void {
  if (arm === 'lean') once('lean');
}

/** The session reached the survival mark in `arm`. */
export function hudAlive(arm: HudArm): void {
  once(`${arm}-${HUD_ALIVE_S}`);
}

/** Forgets what was sent (tests). */
export function resetHudFunnel(): void {
  sent.clear();
}
