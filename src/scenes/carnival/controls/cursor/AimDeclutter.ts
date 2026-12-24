/**
 * During a boss fight, effects near the mouse's aim (coin pops, "+N" words, rings, splashes, sparks)
 * are drawn at 40% of their alpha for that frame only: their alpha is lowered just before the scene
 * renders and given back just after, so no tween or pool sees a changed value. Only depth bands that
 * hold effects are touched (`cursorRules.isClutterDepth`); targets, bombs, health rows and the HUD never.
 */

import Phaser from 'phaser';

import { dimNearAim, isClutterDepth } from './cursorRules';

type Dimmable = Phaser.GameObjects.GameObject &
  Phaser.GameObjects.Components.AlphaSingle &
  Phaser.GameObjects.Components.Depth &
  Phaser.GameObjects.Components.Transform &
  Phaser.GameObjects.Components.Visible;

export class AimDeclutter {
  private readonly _dimmed: { o: Dimmable; a: number }[] = [];
  /** Where the aim is and whether to dim this frame (set by the cursor each frame). */
  aim: { x: number; y: number } | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    _scene.events.on(Phaser.Scenes.Events.PRE_RENDER, this._dim, this);
    _scene.events.on(Phaser.Scenes.Events.RENDER, this._restore, this);
  }

  private _dim(): void {
    const aim = this.aim;
    if (!aim) return;
    for (const child of this._scene.children.list) {
      const o = child as Dimmable;
      if (!o.visible || typeof o.alpha !== 'number' || o.alpha <= 0) continue;
      if (!isClutterDepth(o.depth)) continue;
      const f = dimNearAim(Math.hypot(o.x - aim.x, o.y - aim.y), true);
      if (f >= 1) continue;
      this._dimmed.push({ o, a: o.alpha });
      o.setAlpha(o.alpha * f);
    }
  }

  private _restore(): void {
    for (const d of this._dimmed) if (d.o.active) d.o.setAlpha(d.a);
    this._dimmed.length = 0;
  }

  destroy(): void {
    this._restore();
    this._scene.events.off(Phaser.Scenes.Events.PRE_RENDER, this._dim, this);
    this._scene.events.off(Phaser.Scenes.Events.RENDER, this._restore, this);
  }
}
