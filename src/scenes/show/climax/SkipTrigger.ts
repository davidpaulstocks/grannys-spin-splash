/** Listens for any press (pointer or Space) while armed: the climax's fast-forward. */

import type Phaser from 'phaser';

export class SkipTrigger {
  private _on: (() => void) | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _press: () => void,
  ) {}

  /** Starts listening (once). */
  arm(): void {
    if (this._on) return;
    this._on = this._press;
    this._scene.input.on('pointerdown', this._on);
    this._scene.input.keyboard?.on('keydown-SPACE', this._on);
  }

  /** Stops listening. */
  disarm(): void {
    if (!this._on) return;
    this._scene.input.off('pointerdown', this._on);
    this._scene.input.keyboard?.off('keydown-SPACE', this._on);
    this._on = null;
  }
}
