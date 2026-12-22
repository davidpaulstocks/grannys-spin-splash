/** 'sling': press anywhere, drag back, release to fire along the opposite line (Angry Birds); power sets the burst. */

import type Phaser from 'phaser';

import type { CarnivalFire } from '../CarnivalFire';
import { view } from '../../../utils/view';
import { POUCH } from '../water/waterBomb.data';
import { CTL } from './controls.data';
import { PreviewLine } from './PreviewLine';
import { planShot } from './shotPlan';
import { isClaimed, type Scheme } from './schemeTypes';
import { SlingBand } from './SlingBand';
import { burstFor, pullFrom, type Pt, type Pull } from './slingRules';

export class SlingControl implements Scheme {
  private readonly _line: PreviewLine;
  private readonly _band: SlingBand;
  private _dripAt = 0;
  private _id: number | null = null;
  private _anchor: Pt = { x: 0, y: 0 };
  private _finger: Pt = { x: 0, y: 0 };
  private _pull: Pull | null = null;
  /** The line the last frame's preview drew (read by the dev checks). */
  lastPlan: { angle: number; fixed: boolean; hit: string | null } | null = null;
  private _clock = 0;
  /** Where the muzzle stood before any pull: the rig's look point is measured from here. */
  private readonly _restY: number;
  private readonly _off: (() => void)[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    this._restY = _fire.host.muzzle().y;
    this._line = new PreviewLine(_scene);
    this._band = new SlingBand(_scene);
    const input = _scene.input;
    const down = (p: Phaser.Input.Pointer): void => {
      if (this._id !== null || isClaimed(p.id)) return;
      this._id = p.id;
      this._anchor = { x: p.worldX, y: p.worldY };
      this._finger = this._anchor;
      this._pull = null;
      this._fire.touch = p.wasTouch;
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._finger = { x: p.worldX, y: p.worldY };
      this._pull = pullFrom(this._anchor, this._finger, this._forgiving());
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._id = null;
      const pull = this._pull;
      this._clear();
      if (pull?.active) this._release(pull);
      else this._tapped(p);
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

  private _forgiving(): boolean {
    return this._fire.shots < CTL.forgivingShots;
  }

  /** A press that never became a pull: the first shots still go where it was (a new player taps), later ones do nothing. */
  private _tapped(p: Phaser.Input.Pointer): void {
    if (!this._forgiving()) return;
    this._fire.aimAt(p.worldX, p.worldY, p.wasTouch);
    this._fire.fireNow(this._scene.time.now);
    this._scene.input.emit('ctlrelease');
  }

  private _release(pull: Pull): void {
    const plan = planShot(
      this._fire.host,
      this._fire.shots,
      pull.angle,
      this._forgiving(),
      pull.power,
    );
    const burst = burstFor(pull.power);
    this._fire.shootAt(plan.point.x, plan.point.y, {
      resolved: true,
      exact: true,
      fixed: plan.fixed,
      cageOnly: plan.cageOnly,
      forgiving: this._forgiving(),
      spread: burst.spread,
      sizeMul: burst.sizeMul,
    });
    this._scene.input.emit('ctlrelease');
  }

  private _clear(): void {
    this._pull = null;
    this._line.hide();
    this._band.hide();
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    const pull = this._pull;
    if (this._id === null || !pull?.active) return this._clear();
    const m = this._fire.host.muzzle();
    const plan = planShot(
      this._fire.host,
      this._fire.shots,
      pull.angle,
      this._forgiving(),
      pull.power,
    );
    this.lastPlan = { angle: plan.angle, fixed: plan.fixed, hit: plan.preview.hit?.kind ?? null };
    // The rig turns the way the water will go.
    // (measured from the screen's middle, not the live muzzle: the rig slides toward its aim, and a
    // point measured from a sliding muzzle would run away).
    this._fire.aimAt(
      view.centreX + Math.cos(plan.angle) * CTL.rigLookPx,
      this._restY + Math.sin(plan.angle) * CTL.rigLookPx,
      this._fire.touch,
    );
    this._line.show(
      plan.preview.points,
      plan.preview.end,
      plan.preview.hit !== null,
      this._clock,
      0.4 + 0.6 * pull.power,
    );
    const tint = this._fire.bombTint;
    const hang = this._band.show(
      m,
      this._anchor,
      this._finger,
      plan.angle,
      pull.power,
      pull.length,
      tint,
      this._scene.time.now,
    );
    // The balloon is wet: now and then a drop falls from it.
    if (this._clock - this._dripAt > POUCH.dripGapMs) {
      this._dripAt = this._clock;
      this._fire.water?.drip(hang.x, hang.y, tint);
    }
  }

  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._line.destroy();
    this._band.destroy();
  }
}
