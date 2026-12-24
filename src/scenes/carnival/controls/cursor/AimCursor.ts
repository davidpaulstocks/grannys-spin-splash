/**
 * The desktop aim cursor of the 'point' scheme: one bold baked crosshair drawn exactly at the mouse,
 * over every effect and overlay, so the aim can be found in the busiest boss fight. The OS cursor is
 * hidden only while it shows (a mouse that has moved over the game); otherwise the scheme's own
 * cursor is put back. Smaller inside lock-on brackets, gold with diagonal ticks on the boss's weak
 * point. A finger never sees it. It also runs the boss fight's declutter and effect cap.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import type { CarnivalBoss } from '../../CarnivalBoss';
import type { CarnivalFire } from '../../CarnivalFire';
import type { CarnivalFx } from '../../CarnivalFx';
import { anyLocked } from '../lock/lockRegistry';
import { AimDeclutter } from './AimDeclutter';
import { CURSOR_ART, bakeCursorArt } from './cursorArt';
import { AIM_CURSOR_DEPTH, cursorPulse, cursorState, onWeakPoint } from './cursorRules';

export class AimCursor {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _declutter: AimDeclutter;
  private _shown = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    private readonly _boss: () => CarnivalBoss | null,
    private readonly _fx: () => CarnivalFx | undefined,
  ) {
    bakeCursorArt(_scene);
    this._img = _scene.add
      .image(0, 0, CURSOR_ART.free)
      .setDepth(AIM_CURSOR_DEPTH)
      .setScale(BAKED_SCALE)
      .setVisible(false);
    this._declutter = new AimDeclutter(_scene);
    const ev = _scene.events;
    ev.on(Phaser.Scenes.Events.POST_UPDATE, this._frame, this);
    ev.on(Phaser.Scenes.Events.PAUSE, this._hide, this);
    ev.once(Phaser.Scenes.Events.SHUTDOWN, this._destroy, this);
  }

  private _frame(): void {
    const p = this._scene.input.activePointer;
    const point = this._fire.scheme.variant === 'point';
    const over = this._scene.input.manager.isOver;
    if (!point || p.wasTouch || p.moveTime === 0 || !over) return this._hide();
    const boss = this._boss();
    const fight = !!boss && boss.state === 'fight';
    const weak = fight && boss.vulnerable ? boss.weakNow() : null;
    const x = p.worldX;
    const y = p.worldY;
    const state = cursorState(onWeakPoint(x, y, weak), anyLocked());
    this._img
      .setTexture(state === 'weak' ? CURSOR_ART.weak : CURSOR_ART.free)
      .setPosition(x, y)
      .setScale(BAKED_SCALE * cursorPulse(this._scene.time.now, state))
      .setVisible(true);
    this._declutter.aim = fight ? { x, y } : null;
    const fx = this._fx();
    if (fx) fx.bossFight = fight;
    if (!this._shown) this._scene.input.setDefaultCursor('none');
    this._shown = true;
  }

  private _hide(): void {
    this._img.setVisible(false);
    this._declutter.aim = null;
    const fx = this._fx();
    if (fx) fx.bossFight = false;
    if (!this._shown) return;
    this._shown = false;
    // Back to what the scheme shows of its own: the OS crosshair for the mouse scheme, none for the drawn ones.
    this._scene.input.setDefaultCursor(this._fire.scheme.variant === 'point' ? 'crosshair' : 'none');
  }

  private _destroy(): void {
    const ev = this._scene.events;
    ev.off(Phaser.Scenes.Events.POST_UPDATE, this._frame, this);
    ev.off(Phaser.Scenes.Events.PAUSE, this._hide, this);
    this._declutter.destroy();
    this._img.destroy();
  }
}

/** One line in the scene's build: the cursor runs itself from the scene's events. */
export function attachAimCursor(
  scene: Phaser.Scene,
  fire: CarnivalFire,
  boss: () => CarnivalBoss | null,
  fx: () => CarnivalFx | undefined,
): AimCursor {
  return new AimCursor(scene, fire, boss, fx);
}
