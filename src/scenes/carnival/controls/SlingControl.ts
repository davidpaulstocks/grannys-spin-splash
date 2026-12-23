/** 'sling': press anywhere, drag back, release to fire along the opposite line (Angry Birds); the blaster's launcher decides what flies. */

import type Phaser from 'phaser';

import { playSlingCreak, playSlingReady, playSlingTwang } from '../../../audio/SFX';
import { LOW_POWER } from '../../../config';

import type { CarnivalFire } from '../CarnivalFire';
import { view } from '../../../utils/view';
import { drawnPower, burstCount } from '../launchers/launcherRules';
import { FanRings } from '../launchers/FanRings';
import { planLaunch } from '../launchers/planLaunch';
import { creakIndex, isReady } from '../rig/slingFeelRules';
import { POUCH } from '../water/waterBomb.data';
import { CTL } from './controls.data';
import { PreviewLine } from './PreviewLine';
import { pullLimits, smoothStep } from './pullMap';
import { isClaimed, type Scheme } from './schemeTypes';
import { SlingBand } from './SlingBand';
import { pullFrom, type Pt, type Pull } from './slingRules';

/** The creak index that stands for the full pull's chime. */
const READY_STEP = 99;

export class SlingControl implements Scheme {
  private readonly _line: PreviewLine;
  private readonly _band: SlingBand;
  private readonly _fan: FanRings;
  private _dripAt = 0;
  private _id: number | null = null;
  private _anchor: Pt = { x: 0, y: 0 };
  /** Where the finger is, and the smoothed point the pull is read from (a little jitter does not swing the shot). */
  private _finger: Pt = { x: 0, y: 0 };
  private _felt: Pt = { x: 0, y: 0 };
  private _pull: Pull | null = null;
  private _downAt = 0;
  /** The creature last locked on: kept a little further out so the lock does not flicker. */
  private _keep: number | undefined;
  /** The line the last frame's preview drew (read by the dev checks). */
  lastPlan: {
    angle: number;
    fixed: boolean;
    hit: string | null;
    power: number;
    dist: number;
  } | null = null;
  private _clock = 0;
  /** The mouse's automatic draw is on the launcher: an idle frame leaves its pull alone. */
  autoPull = false;
  /** Until this time the band hangs slack (Granny's hands were hit) and a release throws nothing. */
  private _slackUntil = 0;
  /** The last creak played in this pull (they rise with the power; the ready chime is one past the last). */
  private _creak = 0;
  /** Where the muzzle stood before any pull: the rig's look point is measured from here. */
  private readonly _restY: number;
  private readonly _off: (() => void)[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    /** Which presses may begin a drag-back (the mouse scheme limits it to the zone by the blaster). */
    private readonly _accepts: (p: Phaser.Input.Pointer) => boolean = () => true,
  ) {
    this._restY = _fire.host.muzzle().y;
    this._line = new PreviewLine(_scene);
    this._band = new SlingBand(_scene);
    this._fan = new FanRings(_scene);
    const input = _scene.input;
    const down = (p: Phaser.Input.Pointer): void => {
      if (this._id !== null || isClaimed(p.id) || !this._accepts(p)) return;
      this._id = p.id;
      this._anchor = { x: p.worldX, y: p.worldY };
      this._finger = this._felt = this._anchor;
      this._pull = null;
      this._keep = undefined;
      this._creak = 0;
      this._downAt = _scene.time.now;
      this._fire.touch = p.wasTouch;
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._finger = { x: p.worldX, y: p.worldY };
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._id = null;
      if (_scene.time.now < this._slackUntil) return this._clear();
      // The release uses what the preview last showed, so the ring and the shot always agree.
      const pull = this._pull ?? this._read(this._finger);
      if (pull.active) this._line.fired();
      this._clear();
      if (pull.active) this._release(pull);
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

  /** The pull for a finger point, with the launcher's feel (a long heavy pull or a quick light one) and the drawing time. */
  private _read(pt: Pt): Pull {
    const l = this._fire.launcher;
    const p = pullFrom(
      this._anchor,
      pt,
      this._forgiving(),
      pullLimits(view.width, view.height, l.pullScale),
    );
    const held = this._scene.time.now - this._downAt;
    return { ...p, power: drawnPower(p.power, held, l) };
  }

  /** A press that never became a pull: it always throws to where it was (a tap fires; a drag back is the stronger shot). */
  private _tapped(p: Phaser.Input.Pointer): void {
    this._fire.aimAt(p.worldX, p.worldY, p.wasTouch);
    this._fire.fireNow(this._scene.time.now);
    this._scene.input.emit('ctlrelease');
  }

  private _release(pull: Pull): void {
    const l = this._fire.launcher;
    const lp = planLaunch(
      this._fire.host,
      this._fire.shots,
      pull.angle,
      this._forgiving(),
      pull.power,
      l,
      undefined,
      this._keep,
    );
    const size = CTL.sizeMin + (CTL.sizeMax - CTL.sizeMin) * pull.power;
    const n = burstCount(l, pull.power);
    const fire = (quiet: boolean): void =>
      this._fire.shootAt(lp.point.x, lp.point.y, {
        resolved: true,
        exact: true,
        fixed: lp.plan.fixed,
        cageOnly: lp.plan.cageOnly,
        forgiving: this._forgiving(),
        spread: lp.spread,
        // A rapid burst's small bombs are the same size however hard the pull.
        sizeMul: n > 1 ? 1 : size,
        quiet,
      });
    fire(false);
    this._launchFx(pull.angle, pull.power);
    for (let i = 1; i < n; i++) this._scene.time.delayedCall(i * l.burstGapMs, () => fire(false));
    this._scene.input.emit('ctlrelease');
  }

  /** The release itself: the band whips, the muzzle splashes in the blaster's colour, a twang, a small camera knock. */
  private _launchFx(angle: number, power: number, back?: number): void {
    const m = this._fire.host.muzzle();
    const tint = this._fire.bombTint;
    this._band.release(angle, tint, this._scene.time.now, back);
    // Thrown forward: the burst's 'back' is the way the bomb goes.
    this._fire.water?.burst(m.x, m.y, angle + Math.PI, 0, tint, 0.5 + 0.5 * power, null);
    playSlingTwang(power);
    if (!LOW_POWER) this._scene.cameras.main.shake(80, 0.0015 + 0.003 * power);
  }

  /** A throw with no pull (a mouse click): the band still twangs and the muzzle splashes. */
  twang(angle: number, power: number): void {
    this._launchFx(angle, power, CTL.twangBackPx * (0.5 + 0.5 * power));
  }

  /** Creaks rise as the band is drawn, and a chime marks the full pull. */
  private _strainSound(power: number): void {
    const step = isReady(power) ? READY_STEP : creakIndex(power);
    if (step > this._creak) {
      if (step === READY_STEP) playSlingReady();
      else playSlingCreak(step);
    }
    // A pull let out by two steps or more creaks again on the way back.
    if (step > this._creak || step < this._creak - 1) this._creak = step;
  }

  private _clear(): void {
    this._pull = null;
    if (!this.autoPull) this._fire.host.pull?.(0);
    this._line.hide();
    this._band.hide();
    this._fan.hide();
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    if (this._id === null) {
      this._clear();
      return this._band.idle(
        this._fire.host.muzzle(),
        this._fire.host.forks?.() ?? null,
        this._scene.time.now,
      );
    }
    if (this._scene.time.now < this._slackUntil) return this._clear();
    this._felt = {
      x: smoothStep(this._felt.x, this._finger.x, dtMs, CTL.smoothMs),
      y: smoothStep(this._felt.y, this._finger.y, dtMs, CTL.smoothMs),
    };
    const pull = this._read(this._felt);
    this._pull = pull;
    if (!pull.active) {
      this._keep = undefined;
      return this._clear();
    }
    const l = this._fire.launcher;
    const m = this._fire.host.muzzle();
    const lp = planLaunch(
      this._fire.host,
      this._fire.shots,
      pull.angle,
      this._forgiving(),
      pull.power,
      l,
      undefined,
      this._keep,
    );
    this._keep = lp.locks[0]?.id;
    const plan = lp.plan;
    this.lastPlan = {
      angle: plan.angle,
      fixed: plan.fixed,
      hit: plan.preview.hit?.kind ?? null,
      power: pull.power,
      dist: Math.round(Math.hypot(lp.point.x - m.x, lp.point.y - m.y)),
    };
    // The rig turns the way the water will go (measured from the screen's middle, not the live
    // muzzle: the rig slides toward its aim, and a point from a sliding muzzle would run away).
    this._fire.aimAt(
      view.centreX + Math.cos(plan.angle) * CTL.rigLookPx,
      this._restY + Math.sin(plan.angle) * CTL.rigLookPx,
      this._fire.touch,
    );
    const hot = plan.preview.hit !== null;
    this._fire.host.pull?.(pull.fraction);
    const strength = 0.4 + 0.6 * pull.power;
    this._line.look(this._fire.bombTint, pull, this._anchor, this._felt);
    this._line.show(lp.points, lp.end, hot, this._clock, strength, lp.endRadius, lp.locks);
    this._fan.show(lp.rings, hot, 0.5 + 0.5 * strength);
    const tint = this._fire.bombTint;
    const hang = this._band.show({
      muzzle: m,
      anchor: this._anchor,
      finger: this._finger,
      forks: this._fire.host.forks?.() ?? null,
      angle: plan.angle,
      power: pull.power,
      fraction: pull.fraction,
      full: pull.full,
      tint,
      ms: this._scene.time.now,
    });
    this._strainSound(pull.power);
    // The balloon is wet: now and then a drop falls from it.
    if (this._clock - this._dripAt > POUCH.dripGapMs) {
      this._dripAt = this._clock;
      this._fire.water?.drip(hang.x, hang.y, tint);
    }
  }

  /** Granny's hands were hit: the band goes slack for a moment and the pull builds again from nothing (the finger keeps its drag). */
  drop(): void {
    if (this._id === null) return;
    this._downAt = this._scene.time.now;
    this._slackUntil = this._downAt + CTL.dropSlackMs;
    this._creak = 0;
    this._clear();
  }

  /** A drag-back is under way (the mouse scheme hides its own ring). */
  get dragging(): boolean {
    return this._id !== null;
  }

  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._line.destroy();
    this._band.destroy();
    this._fan.destroy();
  }
}
