/** PICK's two events, each once a session at the first pick settled each way: `pick/tap/start`, `pick/auto/start`. */

import * as poki from '../../../poki';

const _seen = new Set<string>();

/** A pick settled by a press (`tap`) or by the clock (`auto`): reported the first time each way. */
export function pickSettled(how: 'tap' | 'auto'): void {
  if (_seen.has(how)) return;
  _seen.add(how);
  poki.measure('pick', how, 'start');
}

/** Forgets the session's marks (tests). */
export function resetPickFunnel(): void {
  _seen.clear();
}
