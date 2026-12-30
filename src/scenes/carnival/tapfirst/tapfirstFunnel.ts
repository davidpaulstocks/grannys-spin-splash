/**
 * `tapfirst`'s eight event names, sent only for a finger player in the arm they were dealt:
 * `tapfirst-on|off/alive-15|30|60|180/start`. WP1's name budget plugs in through `tapfirstMarkNames()`
 * (the names, for its count test) and `setTapfirstSink` (to route them through its shared helper).
 */

import * as poki from '../../../poki';
import { TAPFIRST } from './tapfirst.data';
import type { TapfirstArm } from './tapfirstRules';

export type TapfirstSink = (category: string, what: string) => void;

const defaultSink: TapfirstSink = (category, what) => poki.measure(category, what, 'start');
let sink: TapfirstSink = defaultSink;
const sent = new Set<string>();

/** Every name this arm can send (8), as `category/what/start`. */
export function tapfirstMarkNames(): string[] {
  const out: string[] = [];
  for (const arm of ['on', 'off'] as const) for (const s of TAPFIRST.marksS) out.push(`tapfirst-${arm}/alive-${s}/start`);
  return out;
}

/** The session reached a survival mark in its arm (each once). */
export function tapfirstAlive(arm: TapfirstArm, seconds: number): void {
  const key = `${arm}/${seconds}`;
  if (sent.has(key)) return;
  sent.add(key);
  sink(`tapfirst-${arm}`, `alive-${seconds}`);
}

/** Routes the marks elsewhere (WP1's helper, tests); null restores the default. */
export function setTapfirstSink(s: TapfirstSink | null): void {
  sink = s ?? defaultSink;
}

export function resetTapfirstFunnel(): void {
  sent.clear();
}
