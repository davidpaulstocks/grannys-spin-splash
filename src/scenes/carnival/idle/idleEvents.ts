/**
 * Events of the idle and exit beats (Poki `measure`, short fixed names): idle/<3|5|9|13>/start for
 * the rungs and exit/intent/start|complete. Stand-ins for the names lane M will list in
 * `funnelBreak.ts`; the same strings, so the call sites need only change their import.
 */

import * as poki from '../../../poki';

/** Rungs that are reported, by the second they begin at in the strategy's naming. */
export function idleRungStarted(rung: 'tiptoe' | 'lure'): void {
  poki.measure('idle', rung === 'tiptoe' ? '3' : '5', 'start');
}

export function exitIntentStarted(): void {
  poki.measure('exit', 'intent', 'start');
}

export function exitIntentCompleted(): void {
  poki.measure('exit', 'intent', 'complete');
}
