/**
 * `gardenlen-quick|long/alive-30|60|180`: the six names the quick arm reports (docs/WP2_QUICK_2026-12-30.md).
 * Each at most once a session. They go to Poki only while `QUICK_MARKS_LIVE` is true; WP1's shared helper may
 * instead take them with `plugQuickMarks(sink)` (called with the category and the mark).
 */

import * as poki from '../../../poki';
import { QUICK_MARKS_LIVE } from './gardenLen.data';

export type QuickMarkSink = (category: string, what: string) => void;

const sent = new Set<string>();
const own: QuickMarkSink = (category, what) => poki.measure(category, what, 'start');
let sink: QuickMarkSink | null = null;

/** The category of an arm's marks. */
export const quickCategory = (arm: 'quick' | 'long'): string => `gardenlen-${arm}`;

/** The session reached `seconds` of live play in `arm`. */
export function quickAlive(
  arm: 'quick' | 'long',
  seconds: number,
  live: boolean = QUICK_MARKS_LIVE,
): void {
  const target = sink ?? (live ? own : null);
  const key = `${arm}/${seconds}`;
  if (!target || sent.has(key)) return;
  sent.add(key);
  target(quickCategory(arm), `alive-${seconds}`);
}

/** Lets another helper take the marks in place of Poki (null: back to the default). */
export function plugQuickMarks(next: QuickMarkSink | null): void {
  sink = next;
}

/** Forgets the session (tests). */
export function resetQuickMarks(): void {
  sent.clear();
  sink = null;
}
