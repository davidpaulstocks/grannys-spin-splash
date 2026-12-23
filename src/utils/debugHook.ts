/**
 * Where a test read-out is put on `window` (`__carnivalScene`, `__jeopDebug`, ...). Only in
 * development and in a test-link build: a plain build (what goes to Poki) leaves `window` alone,
 * so a player's page offers no handle on the game.
 */

import { TEST_LINKS_ENABLED } from '../systems/testSave';

/** True where debug read-outs may exist. */
export const DEBUG_HOOKS_ENABLED: boolean = import.meta.env.DEV || TEST_LINKS_ENABLED;

/** Puts `value` at `window[name]` when read-outs are allowed; does nothing otherwise. */
export function setDebugHook(name: string, value: unknown): void {
  if (!DEBUG_HOOKS_ENABLED || typeof window === 'undefined') return;
  (window as unknown as Record<string, unknown>)[name] = value;
}
