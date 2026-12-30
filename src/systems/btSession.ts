/**
 * The Breakthrough session meter: one object per page (see `breakthroughSession`) that is fed every frame and reports the arms
 * once, the survival marks, who is playing (`funnelEnv.ts`) and the first input. Phaser-free; a scene hook feeds it.
 */

import { audioBus } from '../audio/AudioBus';
import { AliveMarks } from './aliveMarks';
import { firstFifteenFrame } from './firstFifteen';
import { installArmsReadout } from './btFactors';
import { EnvMarks } from './funnelEnv';
import { installLeaveMarker } from './phaseWatch';
import {
  aliveMark,
  leaveMark,
  firstInput,
  reportBreakthroughArms,
  type InputKind,
} from './funnelBreakthrough';

/** Frames longer than this (a hidden tab) count as this much live time. */
export const MAX_FRAME_MS = 1000;

export class BreakthroughSession {
  private readonly _alive = new AliveMarks();
  private readonly _env = new EnvMarks();
  private _input = false;

  constructor() {
    installArmsReadout();
    reportBreakthroughArms();
    installLeaveMarker(leaveMark);
  }

  /** Feeds a frame; `live` is false while the player is not really there. */
  frame(deltaMs: number, live: boolean): void {
    const dt = Math.min(deltaMs, MAX_FRAME_MS);
    for (const mark of this._alive.advance(dt, live)) aliveMark(mark);
    firstFifteenFrame(this._alive.liveMs);
    this._env.frame(dt, () => audioBus.context?.state);
  }

  /** Live play time of the whole session so far, ms (survives scene restarts). */
  get liveMs(): number {
    return this._alive.liveMs;
  }

  /** The first input of the session, once. */
  input(kind: InputKind): void {
    if (kind !== 'move') this._env.press();
    if (this._input) return;
    this._input = true;
    firstInput(kind);
  }
}

let _session: BreakthroughSession | null = null;

/**
 * The one session meter of the page. Every world is a new scene, so a meter made per scene restarted
 * the survival clock at each world (found on build 24b); this one lives as long as the page.
 */
export function breakthroughSession(): BreakthroughSession {
  _session ??= new BreakthroughSession();
  return _session;
}

/** Forgets the shared session (tests). */
export function resetBreakthroughSession(): void {
  _session = null;
}
