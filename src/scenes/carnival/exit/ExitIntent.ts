/**
 * The exit-intent beat: the first time in a session the pointer leaves the frame through the top or
 * the left after a while of play, the nearest pending good thing arrives NOW, from the edge the
 * pointer left by. Nothing blocks, nothing begs, no words. A touch has no pointer to leave with, so
 * the equivalent is the browser taking a touch for its own gesture (`pointercancel`).
 * Other lanes register what can arrive early (`registerExitBeat`); the one built in is a crown.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import { exitIntentCompleted, exitIntentStarted } from '../idle/idleEvents';
import {
  EXIT_COMPLETE_MS,
  EXIT_PRIZE_ID,
  EXIT_PRIZE_INSET_PX,
  EXIT_PRIZE_SPEED_SCALE,
} from './exit.data';
import {
  completedWithin,
  exitSide,
  shouldBringForward,
  type ExitBeat,
  type ExitSide,
} from './exitRules';

const _beats: ExitBeat[] = [];
let _usedThisSession = false;

/** Adds something that can arrive early when the pointer leaves (tried before the built-in crown, newest first). */
export function registerExitBeat(b: ExitBeat): void {
  _beats.unshift(b);
}

/** Test hook: forgets that the beat has fired this session. */
export function resetExitIntentSession(): void {
  _usedThisSession = false;
}

export interface ExitHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly fire: CarnivalFire;
  readonly audio: CarnivalAudio;
  field(): TargetField;
  fx(): CarnivalFx;
}

export class ExitIntent {
  private _startedAt: number | null = null;
  private _shotsAtStart = 0;
  private _completed = false;
  private readonly _onOut = (): void => {
    const f = this._h.fire;
    this._trigger(exitSide(f.aimX, f.aimY, view), f.aimX, f.aimY);
  };
  private readonly _onCancel = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') return;
    const f = this._h.fire;
    this._trigger(exitSide(f.aimX, f.aimY, view), f.aimX, f.aimY);
  };

  constructor(private readonly _h: ExitHost) {
    _h.scene.input.manager.events.on(Phaser.Input.Events.GAME_OUT, this._onOut);
    window.addEventListener('pointercancel', this._onCancel);
  }

  /** Counts the shot that completes the beat. */
  update(nowMs: number): void {
    if (this._startedAt === null || this._completed) return;
    if (this._h.fire.shots > this._shotsAtStart) {
      this._completed = true;
      if (completedWithin(this._startedAt, nowMs, EXIT_COMPLETE_MS)) exitIntentCompleted();
    } else if (nowMs - this._startedAt > EXIT_COMPLETE_MS) {
      this._completed = true;
    }
  }

  destroy(): void {
    this._h.scene.input.manager.events.off(Phaser.Input.Events.GAME_OUT, this._onOut);
    window.removeEventListener('pointercancel', this._onCancel);
  }

  /** Test hook: act as if the pointer left by `side` at (x, y) now. */
  trigger(side: ExitSide, x: number, y: number): boolean {
    return this._trigger(side, x, y);
  }

  private _trigger(side: ExitSide, x: number, y: number): boolean {
    const h = this._h;
    if (!shouldBringForward(side, h.state.runMs, _usedThisSession)) return false;
    if (h.state.mode !== 'play') return false;
    const at = this._arrival(side, x, y);
    const taken = _beats.some((b) => b.bringForward(side, at)) || this._crown(at);
    if (!taken) return false;
    _usedThisSession = true;
    this._startedAt = h.scene.time.now;
    this._shotsAtStart = h.fire.shots;
    this._completed = false;
    exitIntentStarted();
    h.fx().ring(at.x, at.y, 1.8, COLOUR.sunnyGold);
    h.audio.accent('powerup');
    return true;
  }

  /** Where the prize shows up: just inside the edge the pointer left by, level with it. */
  private _arrival(side: ExitSide, x: number, y: number): { x: number; y: number } {
    const f = this._h.field().bounds;
    const clampX = Math.min(
      f.right - EXIT_PRIZE_INSET_PX,
      Math.max(f.left + EXIT_PRIZE_INSET_PX, x),
    );
    const clampY = Math.min(
      f.bottom - EXIT_PRIZE_INSET_PX,
      Math.max(f.top + EXIT_PRIZE_INSET_PX, y),
    );
    if (side === 'left') return { x: f.left + EXIT_PRIZE_INSET_PX, y: clampY };
    if (side === 'right') return { x: f.right - EXIT_PRIZE_INSET_PX, y: clampY };
    if (side === 'bottom') return { x: clampX, y: f.bottom - EXIT_PRIZE_INSET_PX };
    return { x: clampX, y: f.top + EXIT_PRIZE_INSET_PX };
  }

  private _crown(at: { x: number; y: number }): boolean {
    return (
      this._h
        .field()
        .spawn(EXIT_PRIZE_ID, { speedScale: EXIT_PRIZE_SPEED_SCALE, hpScale: 1, at }) !== null
    );
  }
}
