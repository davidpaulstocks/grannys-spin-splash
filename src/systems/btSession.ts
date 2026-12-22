/**
 * The Breakthrough session meter: one object per scene that is fed every frame and reports the arms
 * once, the survival marks, the audio probe and the first input. Phaser-free; a scene hook feeds it.
 */

import { audioBus } from '../audio/AudioBus';
import { AliveMarks } from './aliveMarks';
import { AudioProbe } from './audioProbe';
import { installArmsReadout } from './btFactors';
import {
  aliveMark,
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
  }

  /** Feeds a frame; `live` is false while the player is not really there. */
  frame(deltaMs: number, live: boolean): void {
    const dt = Math.min(deltaMs, MAX_FRAME_MS);
    for (const mark of this._alive.advance(dt, live)) aliveMark(mark);
    const heard = this._probe.advance(dt, live, () => audioBus.context?.state);
    if (heard) audioState(heard);
  }

  /** The first input of the session, once. */
  input(kind: InputKind): void {
    if (this._input) return;
    this._input = true;
    firstInput(kind);
  }
}
