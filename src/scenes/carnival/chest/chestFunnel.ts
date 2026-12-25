/**
 * The chest's event names, never invented elsewhere: `chest/<n>/start` when the chest snaps shut in place
 * `n`, `chest/<n>/complete` when the launcher is in her hands, each once a session. Only places 1 and 2
 * report (`FUNNEL_PLACES`): the name budget (120, start and complete counted apart) holds four more names
 * once RUSH's four survival marks are retired, and the plan's read-out names `chest/1` and `chest/2` only.
 */

import * as poki from '../../../poki';

const sent = new Set<string>();

/** The places whose chest reports (raise to 3 if the budget ever has room for two more names). */
export const FUNNEL_PLACES = 2;

/** The chest of place `n` (1 to 3) snapped shut (`start`) or handed its launcher over (`complete`). */
export function chestEvent(n: number, action: 'start' | 'complete'): void {
  if (!(n >= 1 && n <= FUNNEL_PLACES)) return;
  const key = `${n}/${action}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure('chest', String(n), action);
}

/** Forgets what was sent (tests). */
export function resetChestFunnel(): void {
  sent.clear();
}
