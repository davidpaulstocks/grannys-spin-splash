/** Keeps the painted launcher, its band and its bombs off the main camera while the 3D ones play. The pictures still run exactly as before (their places are what the 3D follows); only this camera skips them. */

import type Phaser from 'phaser';

export class Hidden2d {
  private readonly _mine = new Set<Phaser.GameObjects.GameObject>();

  constructor(private readonly _cam: Phaser.Cameras.Scene2D.Camera) {}

  /** Hides these too (pictures already hidden cost nothing). */
  add(list: readonly Phaser.GameObjects.GameObject[]): void {
    for (const o of list) {
      if (this._mine.has(o)) continue;
      o.cameraFilter |= this._cam.id;
      this._mine.add(o);
      o.once('destroy', () => this._mine.delete(o));
    }
  }

  /** Every picture back as it was. */
  restore(): void {
    for (const o of this._mine) o.cameraFilter &= ~this._cam.id;
    this._mine.clear();
  }
}
