/**
 * The dealt 3D arm's event names (12 in all), never invented elsewhere. Per arm: `world3d/<on|off>/start`
 * (dealt, once a session) and `world3d-<on|off>/alive-60|180/start`; for the 3D arm alone
 * `world3d-on/fps-<lt20|20|30>/start`. Plain: `r3d/late/start` (the stage showed after the loading cap had
 * let the scene go) and `r3d/off/auto` (a device that could not run it, or the frame-rate watch took it
 * away). Each at most once a session.
 */

import * as poki from '../../poki';
import { world3dOn } from './world3dArm';
import { WORLD3D_TAG } from './world3d.data';
import { fpsBucket } from './world3dRules';

const sent = new Set<string>();

function once(category: string, what: string, phase: string): void {
  const key = `${category}/${what}/${phase}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(category, what, phase);
}

/** The session was dealt `arm`. */
export function world3dDealt(arm: 'on' | 'off'): void {
  once(WORLD3D_TAG, arm, 'start');
}

/** A survival mark in `arm`. */
export function world3dAlive(arm: 'on' | 'off', seconds: number): void {
  once(`${WORLD3D_TAG}-${arm}`, `alive-${seconds}`, 'start');
}

/** The 3D arm's frame rate at the mark. */
export function world3dFps(fps: number): void {
  once(`${WORLD3D_TAG}-on`, `fps-${fpsBucket(fps)}`, 'start');
}

/** The stage showed to a player dealt the arm after the scene had gone on without it (the loading cap came first). */
export function r3dLate(): void {
  once('r3d', 'late', 'start');
}

/** A device that cannot run it, or one the watch took it from. */
export function r3dOffAuto(): void {
  once('r3d', 'off', 'auto');
}

/** The launcher overlay left for good (slow, error, lost context): reported for a player dealt the arm; hands `why` back. */
export function r3dLeft(why: string): string {
  if (world3dOn()) r3dOffAuto();
  return why;
}

/** Forgets the session (tests). */
export function resetWorld3dFunnel(): void {
  sent.clear();
}
