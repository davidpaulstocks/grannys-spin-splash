/** The DEPTHFIRE arm of this player (dealt once, 50/50, kept in the save; `?arm=depthfire:on|off` in a test link) and its one event. */

import * as poki from '../../../poki';
import { armOf } from '../../../systems/experiments';
import { DEPTHFIRE_EXPERIMENT } from '../../../systems/experiments.data';
import { DEPTHFIRE_ON } from './depthfire.data';

let sent = false;

export function depthFireOn(on: boolean = DEPTHFIRE_ON): boolean {
  return on && armOf(DEPTHFIRE_EXPERIMENT) === 'on';
}

/** `depthfire/on/start`, once a session. */
export function depthFireStarted(): void {
  if (sent) return;
  sent = true;
  poki.measure('depthfire', 'on', 'start');
}

/** Forgets the session (tests). */
export function resetDepthFireArm(): void {
  sent = false;
}
