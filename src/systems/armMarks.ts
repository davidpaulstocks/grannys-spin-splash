/**
 * A dealt arm's survival marks on the session clock, shared by every arm that wants them (model: HOLD's, now
 * retired). A scene calls `armMarkTicker(spec, arm)` once and feeds the returned function the session's live
 * milliseconds (`breakthroughSession().liveMs`) each frame; each mark is sent once a page session.
 */

import * as poki from '../poki';
import type { ArmMarkSpec } from './armMarks.data';

const sent = new Set<string>();

/** The marks (seconds) in `marks` that lie in (`from`, `to`] ms of live play (pure). */
export function crossedMarks(marks: readonly number[], fromMs: number, toMs: number): number[] {
  return marks.filter((s) => s * 1000 > fromMs && s * 1000 <= toMs);
}

/** `<factor>-<arm>/alive-<s>/start`, once a session; an arm or a mark not in `spec` sends nothing. */
export function armAlive(spec: ArmMarkSpec, arm: string, seconds: number): void {
  if (!spec.arms.includes(arm) || !spec.marksS.includes(seconds)) return;
  const category = `${spec.factor}-${arm}`;
  const what = `alive-${seconds}`;
  const key = `${category}/${what}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(category, what, 'start');
}

/** Every name a factor can send (a test counts them against the budget). */
export function armMarkNames(spec: ArmMarkSpec): string[] {
  return spec.arms.flatMap((arm) =>
    spec.marksS.map((s) => `${spec.factor}-${arm}/alive-${s}/start`),
  );
}

/** Starts a ticker for `arm`: call the result with the session's live ms each frame. */
export function armMarkTicker(
  spec: ArmMarkSpec,
  arm: string,
  startMs = 0,
): (liveMs: number) => void {
  let seen = startMs;
  return (liveMs) => {
    for (const s of crossedMarks(spec.marksS, seen, liveMs)) armAlive(spec, arm, s);
    seen = Math.max(seen, liveMs);
  };
}

/** Forgets what was sent (tests). */
export function resetArmMarks(): void {
  sent.clear();
}
