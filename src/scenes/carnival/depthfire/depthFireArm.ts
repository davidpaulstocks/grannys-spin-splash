/** The DEPTHFIRE arm of this player (dealt once, 50/50, kept in the save; `?arm=depthfire:on|off` in a test link) and its one event. */

import * as poki from '../../../poki';
import { world3dOn } from '../../../r3d/world3d/world3dArm';
import { armOf } from '../../../systems/experiments';
import { DEPTHFIRE_EXPERIMENT } from '../../../systems/experiments.data';
import { DEPTHFIRE_ON, DEPTHFIRE_REPORTED } from './depthfire.data';

let sent = false;

export function depthFireOn(on: boolean = DEPTHFIRE_ON): boolean {
  return on && (world3dOn() || armOf(DEPTHFIRE_EXPERIMENT) === 'on');
}

/** `depthfire/on/start`, once a session. */
export function depthFireStarted(): void {
  // Not reported while the dealt 3D game forces this on (the event-name budget, docs/SHIP3D_2026-12-30.md).
  if (!DEPTHFIRE_REPORTED || sent) return;
  sent = true;
  poki.measure('depthfire', 'on', 'start');
}

/** Forgets the session (tests). */
export function resetDepthFireArm(): void {
  sent = false;
}
