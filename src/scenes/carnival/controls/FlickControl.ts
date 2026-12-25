/** 'flick': touch anywhere on the wall, slide to adjust under a dotted line, release to fire at that point. */

import type Phaser from 'phaser';

import type { CarnivalFire } from '../CarnivalFire';
import { resolveTapAim } from './aimRules';
import { PreviewLine } from './PreviewLine';
import { previewPath } from './previewRules';
import { BOLT_RADIUS } from '../carnival.data';
import { assistStrength, shotSpec } from '../level/levelShot';
import { lockForPoint, lockedPath } from './lock/lockRules';
import { PressOwner } from './pressWatch';
import { isClaimed, type Scheme } from './schemeTypes';

export class FlickControl implements Scheme {
  private readonly _line: PreviewLine;
  private readonly _own = new PressOwner();
  private _at = { x: 0, y: 0 };
  private _clock = 0;
  private readonly _off: (() => void)[] = [];

  constructor(
    _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    this._line = new PreviewLine(_scene);
    const input = _scene.input;
    const set = (p: Phaser.Input.Pointer): void => {
      this._at = { x: p.worldX, y: p.worldY };
      this._fire.touch = p.wasTouch;
    };
    const down = (p: Phaser.Input.Pointer): void => {
      if (this._own.id !== null || isClaimed(p.id)) return;
      this._own.take(p.id);
      set(p);
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (p.id === this._own.id) set(p);
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._own.id) return;
      this._own.drop();
      set(p);
      this._line.fired();
      this._line.hide();
      this._fire.shootAt(this._at.x, this._at.y, { forgiving: this._fire.shots < 3 });
      input.emit('ctlrelease');
    };
    input.on('pointerdown', down);
    input.on('pointermove', move);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    this._off.push(
      () => input.off('pointerdown', down),
      () => input.off('pointermove', move),
      () => input.off('pointerup', up),
      () => input.off('pointerupoutside', up),
    );
  }

  /** A flick whose pointer has been up for `maxAgeMs` with no release heard is let go (`pressWatch.ts`). */
  watchdog(now: number, down: (id: number) => boolean, maxAgeMs?: number): void {
    if (this._own.dropIfStale(now, down, maxAgeMs)) this._line.hide();
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    if (this._own.id === null) return;
    const host = this._fire.host;
    const first = this._fire.shots === 0;
    const entries = host.assistTargets();
    const r = resolveTapAim(this._at.x, this._at.y, entries, {
      first,
      strength: first ? 1 : assistStrength(host.runMs()),
      touch: this._fire.touch,
    });
    const m = host.muzzle();
    const plan = previewPath(m, Math.atan2(r.y - m.y, r.x - m.x), host.hittables(), {
      reach: BOLT_RADIUS,
      ricochet: shotSpec(host.tier()).ricochet && !r.fixed,
    });
    // The rig turns toward the finger.
    this._fire.aimAt(this._at.x, this._at.y, this._fire.touch);
    const locks = lockForPoint(r, entries);
    const shown = lockedPath(plan.points, plan.end, locks);
    this._line.show(shown.points, shown.end, plan.hit !== null, this._clock, 1, 0, locks);
  }

  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._line.destroy();
  }
}
