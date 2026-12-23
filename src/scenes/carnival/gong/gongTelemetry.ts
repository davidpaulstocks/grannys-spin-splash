/**
 * The Gong's telemetry: every strike is a timestamp of boredom. A strike is logged with its live-play
 * time, wave and family (console and `window.__gongLog`, which recordings' data files carry). Its
 * `gong/<n>` Poki names are retired (the name budget went to the jeopardy funnel).
 */

import { setDebugHook } from '../../../utils/debugHook';

export interface GongStrike {
  readonly use: number;
  readonly runMs: number;
  readonly wave: number;
  /** The family on screen when struck, or null. */
  readonly family: string | null;
  /** What it did. */
  readonly effect: string;
  readonly accidental: boolean;
}

const _log: GongStrike[] = [];

/** Records a strike; reports the milestone uses once each. */
export function logStrike(s: GongStrike): void {
  _log.push(s);
  setDebugHook('__gongLog', _log);
  console.info(
    `[gong] use=${s.use} t=${Math.round(s.runMs)} wave=${s.wave} family=${s.family ?? '-'} ${s.effect}`,
  );
}

/** The strikes so far this page (for tests and the debug hook). */
export function strikeLog(): readonly GongStrike[] {
  return _log;
}
