/** 'stick': a floating thumb stick on the left moves a crosshair; the big FIRE button on the right streams or blasts at it. */

import Phaser from 'phaser';

import { FloatingStick, stickRegion, type StickHost } from '../../../ui/FloatingStick';
import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { CTL } from './controls.data';
import { FireBtn } from './FireBtn';
import { PreviewLine } from './PreviewLine';
import { BOLT_RADIUS } from '../carnival.data';
import { shotSpec } from '../level/levelShot';
import { previewPath } from './previewRules';
import { lockForPoint, lockedPath } from './lock/lockRules';
import { isClaimed, type Scheme } from './schemeTypes';
import { easeStep, stickTarget } from './stickRules';
import { TapControl } from './TapControl';
import type { Pt } from './slingRules';

export class StickControl implements Scheme {
  private readonly _stick: FloatingStick;
  private readonly _btn: FireBtn;
  private readonly _mouse: TapControl;
  private readonly _line: PreviewLine;
  private _push: Pt | null = null;
  private _base: Pt = { x: view.centreX, y: view.top + (view.bottom - view.top) * 0.4 };
  private _cursor: Pt = { ...this._base };
  private _held = false;
  private _clock = 0;
  private readonly _host: StickHost = { stickRegion: null };
  private readonly _wall: (p: Phaser.Input.Pointer) => void;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    this._mouse = new TapControl(_scene, _fire, false);
    this._line = new PreviewLine(_scene);
    this._stick = new FloatingStick({
      scene: _scene,
      input: this._host,
      key: 'ctl-stick',
      onPush: (push) => (this._push = push),
      wanted: () => true,
    });
    this._btn = new FireBtn(
      _scene,
      () => {
        this._line.fired();
        _fire.aimAt(this._cursor.x, this._cursor.y, true);
        _fire.fireNow(_scene.time.now);
      },
      (held) => (_fire.down = held),
    );
    // A touch elsewhere on the wall is a blast at the crosshair (the stick and the button have theirs).
    this._wall = (p) => {
      if (!p.wasTouch || isClaimed(p.id) || stickRegion(p.worldX, p.worldY)) return;
      const bx = this._btn.centre;
      if (Math.hypot(p.worldX - bx.x, p.worldY - bx.y) < CTL.fireSizePx * 0.7) return;
      this._line.fired();
      _fire.aimAt(this._cursor.x, this._cursor.y, true);
      _fire.fireNow(_scene.time.now);
    };
    _scene.input.on('pointerdown', this._wall);
    _fire.aimAt(this._cursor.x, this._cursor.y, true);
  }

  private _box(): { left: number; top: number; right: number; bottom: number } {
    return {
      left: view.left + 40,
      right: view.right - 40,
      top: view.top + 160,
      bottom: view.bottom - 330,
    };
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    if (this._push && !this._held) {
      this._held = true;
      this._base = { ...this._cursor };
    }
    if (!this._push) this._held = false;
    if (this._push) {
      this._cursor = easeStep(
        this._cursor,
        stickTarget(this._base, this._push, this._box()),
        dtMs / 1000,
      );
    }
    // A mouse moving (not touch) owns the aim while it moves; the stick owns it otherwise.
    if (this._fire.touch || this._push) this._fire.aimAt(this._cursor.x, this._cursor.y, true);
    const host = this._fire.host;
    const m = host.muzzle();
    const path = previewPath(
      m,
      Math.atan2(this._fire.aimY - m.y, this._fire.aimX - m.x),
      host.hittables(),
      {
        reach: BOLT_RADIUS,
        ricochet: shotSpec(host.tier()).ricochet,
      },
    );
    const locks = lockForPoint({ x: this._fire.aimX, y: this._fire.aimY }, host.assistTargets());
    const shown = lockedPath(path.points, path.end, locks);
    this._line.show(shown.points, shown.end, path.hit !== null, this._clock, 0.55, 0, locks);
  }

  cross(moved: boolean): boolean {
    return moved;
  }

  destroy(): void {
    this._scene.input.off('pointerdown', this._wall);
    this._stick.destroy();
    this._btn.destroy();
    this._mouse.destroy();
    this._line.destroy();
    this._fire.down = false;
  }
}
