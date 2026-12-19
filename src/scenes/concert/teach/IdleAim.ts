/**
 * A first-ever player who has not moved or pressed for a few seconds is shown where to aim: the
 * painted hand slides to the nearest musician (or the empty chair) and presses it, again every few
 * seconds until the first purchase. Any movement or press puts it away. Never in a later session.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { TeachHand } from './TeachHand';
import { IDLE_AIM_SHOW_MS, idleAimDue } from './idleAimRules';

interface Point {
  x: number;
  y: number;
}

export class IdleAim {
  private readonly _firstEver: boolean;
  private readonly _openedAt: number;
  private _lastActive: number;
  private _lastShown: number | null = null;
  private _hand: TeachHand | null = null;
  private _handUntil = 0;

  /** @param _target where the hand should point now, or null when there is nothing to point at; @param _bought true once the player has bought anything (the teaching marks it) */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _target: () => Point | null,
    private readonly _bought: () => boolean,
  ) {
    this._firstEver = !saveManager.load().hasPlayed;
    this._openedAt = _scene.time.now;
    this._lastActive = _scene.time.now;
    if (!this._firstEver) return;
    const touch = (): void => this._touched();
    _scene.input.on('pointermove', touch);
    _scene.input.on('pointerdown', touch);
    _scene.input.keyboard?.on('keydown', touch);
    _scene.events.once('shutdown', () => {
      _scene.input.off('pointermove', touch);
      _scene.input.off('pointerdown', touch);
      _scene.input.keyboard?.off('keydown', touch);
      this._put();
    });
  }

  /** Called every frame. */
  update(): void {
    if (!this._firstEver) return;
    const now = this._scene.time.now;
    if (this._hand && now >= this._handUntil) this._put();
    if (this._hand) return;
    const due = idleAimDue({
      firstEver: this._firstEver,
      bought: this._bought(),
      now,
      openedAt: this._openedAt,
      lastActive: this._lastActive,
      lastShown: this._lastShown,
    });
    if (!due || !this._target()) return;
    this._lastShown = now;
    this._handUntil = now + IDLE_AIM_SHOW_MS;
    this._hand = new TeachHand(this._scene, this._target, false);
  }

  private _touched(): void {
    this._lastActive = this._scene.time.now;
    this._put();
  }

  private _put(): void {
    this._hand?.stop();
    this._hand = null;
  }
}
