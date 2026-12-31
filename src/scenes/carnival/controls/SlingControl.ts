/** 'sling': press anywhere, drag back, release to fire along the opposite line (Angry Birds); the blaster's launcher decides what flies. */

import { pouchWater } from '../onebomb/onebombRules';
import { armed } from '../superbomb/superState';
import type Phaser from 'phaser';

import { playRelease } from '../juice/juiceAudio';

import type { CarnivalFire } from '../CarnivalFire';
import { view } from '../../../utils/view';
import { drawnPower } from '../launchers/launcherRules';
import { FanRings } from '../launchers/FanRings';
import { planLaunch } from '../launchers/planLaunch';
import { throwRelease } from '../launchers/payloads/releaseShots';
import { POUCH } from '../water/waterBomb.data';
import { CTL } from './controls.data';
import { PreviewLine } from './PreviewLine';
import { pullLimits, smoothStep } from './pullMap';
import { PressOwner, onPageLeave, releaseCancelled } from './pressWatch';
import { isClaimed, type Scheme } from './schemeTypes';
import { SlingBand } from './SlingBand';
import { strainSound } from './slingStrain';
import { safePullFrom, type Pt, type Pull, type SlingPlanReadout } from '../bottomsafe/safePull';
import { pulledShot } from '../skill/shotRules';
import { tapLob } from '../skill/tapLob';
import { fingerTap } from '../touchfix/fingerTap';
import { playEngineRelease } from '../rig/engineRelease';
import { ChargeHook } from '../charge/ChargeHook';
import { recordThrow } from '../easyaim/throwHook';

export class SlingControl implements Scheme {
  private readonly _line: PreviewLine;
  private readonly _band: SlingBand;
  private readonly _fan: FanRings;
  private _dripAt = 0;
  /** The finger (or mouse press) pulling the band back, and since when (the watchdog lets a lost one go). */
  private readonly _own = new PressOwner();
  private _anchor: Pt = { x: 0, y: 0 };
  /** Where the finger is, and the smoothed point the pull is read from (a little jitter does not swing the shot). */
  private _finger: Pt = { x: 0, y: 0 };
  private _felt: Pt = { x: 0, y: 0 };
  private _pull: Pull | null = null;
  private _downAt = 0;
  /** The creature last locked on: kept a little further out so the lock does not flicker. */
  private _keep: number | undefined;
  /** The line the last frame's preview drew (read by the dev checks). */
  lastPlan: SlingPlanReadout | null = null;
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
  /** Holding a pull still builds pressure for a charged blast (`charge/`). */
  private readonly _charge: ChargeHook;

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
    this._charge = new ChargeHook(_scene, _fire);
    const input = _scene.input;
    const down = (p: Phaser.Input.Pointer): void => {
      if (this._own.id === null && !isClaimed(p.id) && this._accepts(p)) this.begin(p);
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._own.id) return;
      this._finger = { x: p.worldX, y: p.worldY };
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._own.id) return;
      this._own.drop();
      if (releaseCancelled(p) || _scene.time.now < this._slackUntil) return this._clear();
      // The release uses what the preview last showed, so the ring and the shot always agree.
      const pull = this._pull ?? this._read(this._finger);
      if (pull.active) this._line.fired();
      const blast = pull.active && this._charge.release(this.lastPlan);
      this._clear();
      // A pull throws once the pouch has refilled (never lost); a press that never became one is a quick lob.
      if (blast) this._launchFx(this.lastPlan?.angle ?? pull.angle, 1);
      else if (pull.active) this._fire.reload.request(armed(this._throw.bind(this), pull), true);
      else if (!fingerTap(this._scene, this._fire, p, (a, w) => this.twang(a, w)))
        tapLob(this._fire, p.worldX, p.worldY, p.wasTouch);
      this._scene.input.emit('ctlrelease');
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
      // The window blurring or the tab hiding lets a pull go with no throw.
      onPageLeave(() => this._own.id !== null && (this._own.drop(), this._clear())),
    );
  }

  /** A drag-back for `p`, pulled from `anchor` and drawn since `downAt` (the mouse hands over a press that has moved). */
  begin(p: Phaser.Input.Pointer, anchor?: Pt, downAt = this._scene.time.now): void {
    this._own.take(p.id);
    this._finger = { x: p.worldX, y: p.worldY };
    this._anchor = this._felt = anchor ?? this._finger;
    this._pull = null;
    this._keep = undefined;
    this._creak = 0;
    this._downAt = downAt;
    this._fire.touch = p.wasTouch;
  }

  private _forgiving(): boolean {
    return this._fire.shots < CTL.forgivingShots;
  }

  /** The pull for a finger point, with the launcher's feel (a long heavy pull or a quick light one) and the drawing time. */
  private _read(pt: Pt): Pull {
    const l = this._fire.launcher;
    const lim = pullLimits(view.width, view.height, l.pullScale, this._fire.touch);
    const p = safePullFrom(this._anchor, pt, this._forgiving(), lim, this._fire.touch);
    const held = this._scene.time.now - this._downAt;
    return { ...p, power: drawnPower(p.power, held, l) };
  }

  private _throw(pull: Pull): void {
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
    // The first bomb now, a burst's others after their gaps, a volley's each to its own ring.
    const shot = pulledShot(pull.power);
    throwRelease(this._scene, this._fire, lp, l, pull.power, {
      forgiving: this._forgiving(),
      size,
      shot,
    });
    this._launchFx(pull.angle, pull.power);
  }

  /**
   * The release itself: the band whips, the muzzle splashes in the blaster's colour, a twang, a small
   * camera knock; for a shot held in its cup (a trebuchet's), when it leaves the cup.
   */
  private _launchFx(angle: number, power: number, back?: number): void {
    const hold = this._fire.host.shotHold?.() ?? 0;
    if (hold <= 0) return this._launchFxNow(angle, power, back);
    this._scene.time.delayedCall(hold, () => this._launchFxNow(angle, power, back));
  }

  private _launchFxNow(angle: number, power: number, back?: number): void {
    const m = this._fire.host.muzzle();
    const tint = this._fire.bombTint;
    recordThrow(angle, this.lastPlan?.angle ?? null, power);
    this._band.release(angle, tint, this._scene.time.now, back);
    // Thrown forward: the burst's 'back' is the way the bomb goes.
    pouchWater(this._fire)?.burst(m.x, m.y, angle + Math.PI, 0, tint, 0.5 + 0.5 * power, null);
    playRelease(power, this._fire.launcher.gunId);
    playEngineRelease(this._scene, this._fire.launcher.gunId, m, power, tint);
  }

  /** A throw with no pull (a mouse click): the band still twangs and the muzzle splashes. */
  twang(angle: number, power: number): void {
    this._launchFx(angle, power, CTL.twangBackPx * (0.5 + 0.5 * power));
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
    if (this._own.id === null) {
      this._clear();
      return this._band.idle(this._fire.host);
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
    this._fan.show(lp.rings, hot, 0.5 + 0.5 * strength, lp.marks);
    const tint = this._fire.bombTint;
    const hang = this._band.show({
      muzzle: m,
      anchor: this._anchor,
      finger: this._charge.shake(this._finger),
      forks: this._fire.host.forks?.() ?? null,
      angle: plan.angle,
      power: pull.power,
      fraction: pull.fraction,
      full: pull.full,
      tint,
      ms: this._scene.time.now,
    });
    this._creak = strainSound(pull.power, this._creak);
    this._charge.feed(this._finger, true, hang);
    // The balloon is wet: now and then a drop falls from it.
    if (this._clock - this._dripAt > POUCH.dripGapMs) {
      this._dripAt = this._clock;
      this._fire.water?.drip(hang.x, hang.y, tint);
    }
  }

  /** Granny's hands were hit: the band goes slack for a moment and the pull builds again from nothing (the finger keeps its drag). */
  drop(): void {
    if (this._own.id === null) return;
    this._downAt = this._scene.time.now;
    this._slackUntil = this._downAt + CTL.dropSlackMs;
    this._creak = 0;
    this._clear();
  }

  /** A drag-back is under way (the mouse scheme hides its own ring). */
  get dragging(): boolean {
    return this._own.id !== null;
  }

  /** A drag-back whose pointer has been up for `maxAgeMs` with no release heard is let go (`pressWatch.ts`). */
  watchdog(now: number, down: (id: number) => boolean, maxAgeMs?: number): void {
    if (this._own.dropIfStale(now, down, maxAgeMs)) this._clear();
  }

  /** The launcher changed mid-press (a purchase): the pull is read afresh with the new one; the release still throws. */
  launcherChanged(): void {
    this._keep = undefined;
    this._creak = this._slackUntil = 0;
    this._clear();
  }

  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._charge.destroy();
    this._line.destroy();
    this._band.destroy();
    this._fan.destroy();
  }
}
