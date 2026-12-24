/**
 * The Breakthrough session meter: one object per page (see `breakthroughSession`) that is fed every frame and reports the arms
 * once, the survival marks, the audio probe and the first input. Phaser-free; a scene hook feeds it.
 */

import { audioBus } from '../audio/AudioBus';
import { AliveMarks } from './aliveMarks';
import { AudioProbe } from './audioProbe';
import { installArmsReadout } from './btFactors';
import { installLeaveMarker } from './phaseWatch';
import {
  aliveMark,
  leaveMark,
  audioState,
  firstInput,
  reportBreakthroughArms,
  type InputKind,
} from './funnelBreakthrough';

/** Frames longer than this (a hidden tab) count as this much live time. */
export const MAX_FRAME_MS = 1000;

export class BreakthroughSession {
  private readonly _alive = new AliveMarks();
  private readonly _probe = new AudioProbe();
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
    const heard = this._probe.advance(dt, live, () => audioBus.context?.state);
    if (heard) audioState(heard);
  }

  /** Live play time of the whole session so far, ms (survives scene restarts). */
  get liveMs(): number {
    return this._alive.liveMs;
  }

  /** The first input of the session, once. */
  input(kind: InputKind): void {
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
