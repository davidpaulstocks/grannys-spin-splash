/**
 * Arrow keys and WASD steer the aim when no pointer is doing it (wave 3: a player who used the
 * arrows got a jet that moved a little and stopped). A held key moves the aim `KEY_AIM_PX_PER_S` a
 * second through the input's aim override, which also counts as having aimed, so the water flows
 * exactly as it does for a mouse; letting go leaves the aim where it stopped, and the mouse takes
 * over again the moment it moves. Space is the input's own blast and is not read here.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { KEY_AIM_PX_PER_S } from '../restore.data';
import type { Point, RestoreContext } from '../restore.types';
import { keyDirection, steerPoint } from './hoseRules';

export class KeySteer {
  private readonly _keys: Record<'left' | 'right' | 'up' | 'down', Phaser.Input.Keyboard.Key[]>;
  private _point: Point | null = null;
  private readonly _onMouse = (): void => this._release();

  constructor(private readonly _ctx: RestoreContext) {
    const kb = _ctx.scene.input.keyboard;
    const K = Phaser.Input.Keyboard.KeyCodes;
    const add = (code: number): Phaser.Input.Keyboard.Key[] => (kb ? [kb.addKey(code)] : []);
    this._keys = {
      left: [...add(K.LEFT), ...add(K.A)],
      right: [...add(K.RIGHT), ...add(K.D)],
      up: [...add(K.UP), ...add(K.W)],
      down: [...add(K.DOWN), ...add(K.S)],
    };
    _ctx.scene.input.on('pointermove', this._onMouse);
  }

  /** One frame: moves the aim while a key is held. */
  update(delta: number): void {
    const held = (keys: Phaser.Input.Keyboard.Key[]): boolean => keys.some((k) => k.isDown);
    const { dx, dy } = keyDirection(
      held(this._keys.left),
      held(this._keys.right),
      held(this._keys.up),
      held(this._keys.down),
    );
    if (dx === 0 && dy === 0) {
      this._release();
      return;
    }
    const { input, run } = this._ctx;
    if (!run.started) input.emit('first-input');
    if (run.leaving) return;
    const start =
      this._point ?? (input.hasAimed() ? input.getPointer() : { x: view.centreX, y: view.centreY });
    this._point = steerPoint(start, dx, dy, delta, KEY_AIM_PX_PER_S, {
      left: view.left,
      top: view.top,
      right: view.right,
      bottom: view.bottom,
    });
    input.setAimOverride(this._point, false);
  }

  /** True while the keys hold the aim. */
  get steering(): boolean {
    return this._point !== null;
  }

  destroy(): void {
    this._ctx.scene.input.off('pointermove', this._onMouse);
    this._release();
  }

  private _release(): void {
    if (!this._point) return;
    this._point = null;
    this._ctx.input.setAimOverride(null);
  }
}
