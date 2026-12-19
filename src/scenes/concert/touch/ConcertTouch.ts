/**
 * The Concert's phone and tablet controls: you stand behind a big arcade gun (owner, 2026-12-19:
 * a finger on the target hides the jet). One thumb GRABS the gun anywhere in the lower part of the
 * screen and drags it (relative, like a turret: touch/TouchGrabAim.ts); the other holds a big FIRE
 * button (held is a jet, a tap a squirt), and the water flows only on the trigger. Until the first
 * drag, tapping the wall aims a reticle drawn 90 px above the finger and squirts, and a painted
 * hand shows "drag the gun", then FIRE. A mouse is untouched: its water flows by itself as before.
 *
 * Experiment `control`, arm B (one thumb): no FIRE button; the thumb on the gun is the trigger, so
 * a drag is a continuous flow, a tap a short squirt, and the aim newly landing on another
 * instrument while it flows is a press (verb/ConcertVerb reads pressure from contact time).
 */

import Phaser from 'phaser';

import { controlArm, controlReturn, controlUsed } from '../../../systems/funnel';
import { readDeviceFacts, wantsTouchControls } from '../../../ui/touchControls';
import { AimLine } from '../../show/pressure/AimLine';
import { FireButton } from '../../show/pressure/FireButton';
import { Pressure } from '../../show/pressure/Pressure';
import type { ConcertKit } from '../concertKit.types';
import { FlightRead } from './FlightRead';
import { GunHero } from './GunHero';
import { ThumbTutorial } from './ThumbTutorial';
import { ThumbSpring } from './ThumbSpring';
import { TouchCoach } from './TouchCoach';
import { TouchGrabAim } from './TouchGrabAim';
import { watchTouchLoss } from './touchLoss';
import { TurretMount } from './TurretMount';
import { turretViewOn } from './turretView';
import { FINGER_LIFT_PX, GRAB_TAP_FIRE_MS } from './touch.data';
import { controlArmName, oneThumb } from './thumbMode';
import { discUnder, entryPress, newEntryMemory } from './thumbRules';
import { isHitLanding, type Pt } from './touchRules';

export class ConcertTouch {
  private readonly _stick: TouchGrabAim;
  private readonly _hero: GunHero;
  private readonly _turret: TurretMount | null;
  private readonly _read: FlightRead;
  private readonly _line: AimLine;
  private _fire: FireButton | null = null;
  private _wallId = -1;
  private _firePressed = false;
  private _wallTold = false;
  private readonly _coach: TouchCoach;
  private readonly _tut: ThumbTutorial | null;
  private readonly _spring: ThumbSpring | null;
  private _tapUntil = 0;
  private _demoAim = false;
  private readonly _thumb = oneThumb();
  private readonly _entry = newEntryMemory();
  private _tutOn = false;
  private _told = false;
  private _armTold = false;
  private _objectivePt: Pt | null = null;

  constructor(
    private readonly _kit: ConcertKit,
    gunColour: number,
  ) {
    const scene = _kit.scene;
    this._stick = new TouchGrabAim(
      _kit,
      () => this._controls(),
      () => this._report('stick'),
      this._thumb,
    );
    this._coach = new TouchCoach(
      _kit,
      () => this._stick.grip,
      () => this._fire?.centre ?? null,
      this._thumb,
    );
    this._tut = this._thumb
      ? new ThumbTutorial(
          _kit,
          () => this._stick.grip,
          () => this._objectivePt,
        )
      : null;
    this._spring = this._thumb ? new ThumbSpring(_kit) : null;
    this._hero = new GunHero(_kit);
    this._turret = turretViewOn(scene.game) ? new TurretMount(_kit) : null;
    this._read = new FlightRead(_kit, gunColour);
    this._line = new AimLine(scene);
    _kit.input.extraHeld = () => (this._fire?.held ?? false) || (this._thumb && this._stick.held);
    // A touch on the bare wall (not the stick's corner, not a button) is the fallback aim and squirt.
    _kit.input.on('blast', () => this.finger && this._controls() && this._hero.squirt());
    scene.input.on('pointerdown', this._down, this);
    scene.input.on('pointerup', this._up, this);
    scene.input.on('pointerupoutside', this._up, this);
    // A phone plays at once: the band's verbs, padlocks and weather start with the scene, not the first touch.
    scene.events.once(Phaser.Scenes.Events.UPDATE, () => {
      if (this._controls()) _kit.input.emit('play-now');
    });
    const unwatch = watchTouchLoss(() => this._letGo());
    scene.events.once('shutdown', () => {
      unwatch();
      this._destroy();
    });
  }

  /** True while the phone's own coach or thumb tutorial is demonstrating the controls. */
  get demoing(): boolean {
    return this._tutOn || this._coach.showing;
  }

  /** True while a finger is the player (a mouse after it takes the aim back, and the Concert plays as on desktop). */
  get finger(): boolean {
    return this._kit.input.isTouchAim();
  }

  /** The controls are on screen: a handheld, a phone-shaped frame or a finger in use. */
  private _controls(): boolean {
    return wantsTouchControls(readDeviceFacts(this._kit.scene.game), this.finger);
  }

  /** The chair guide's say about the coach's demo (see TouchCoach.guide). */
  guide(target: Pt | null, wanted: boolean, reachable = true): void {
    // The tutorial's demo drag only aims where the stick can put the crosshair.
    this._objectivePt = reachable ? target : null;
    this._coach.guide(target, wanted && !this._tutOn && (this._tut?.released ?? true));
  }

  /** True while the phone's own demo (the tutorial's or the coach's glove) is on screen: no other hand may show then. */
  get demoShowing(): boolean {
    return this._tutOn || this._coach.showing;
  }

  /** True when the touch controls are on screen (a phone or a finger in use), so the hand is the coach's drag. */
  get handled(): boolean {
    return this._controls();
  }

  /** A touch was lost (cancelled, the page hidden, the window blurred): nothing stays grabbed or held. */
  private _letGo(): void {
    this._wallId = -1;
    this._tapUntil = 0;
    this._stick.release();
    this._fire?.release();
    this._kit.input.resetPointerState();
  }

  /** Reports which control played this show: arm B reports `thumb` whatever touched, once. */
  private _report(how: 'wall' | 'stick' | 'button'): void {
    if (this._thumb) {
      if (this._told) return;
      this._told = true;
      controlUsed('thumb', true);
    } else controlUsed(how, true);
  }

  private _down(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (p.wasTouch) this._coach.touched(this._kit.scene.time.now);
    if (!p.wasTouch || this._wallId >= 0 || over.length > 0) return;
    if (this._kit.input.stickRegion?.(p.worldX, p.worldY)) return;
    this._wallId = p.id;
    // One thumb: a tap on the bare wall aims at the point tapped, whatever the aim return was doing.
    if (this._thumb) this._stick.aimAt({ x: p.worldX, y: p.worldY });
    if (!this._wallTold) {
      this._wallTold = true;
      this._report('wall');
    }
  }

  private _up(p: Phaser.Input.Pointer): void {
    if (p.id === this._wallId) this._wallId = -1;
  }

  private _build(): void {
    const kit = this._kit;
    this._fire = new FireButton({
      scene: kit.scene,
      input: kit.input,
      pressure: new Pressure(() => undefined),
      onPress: () => {
        if (!this._firePressed) this._report('button');
        this._firePressed = true;
        // One press, as a click is: the kick, the blast and the verb layer's pressure all hang on it.
        kit.input.emit('blast');
      },
    });
  }

  /** One frame. `time` is the scene clock; `delta` ms. */
  update(time: number, delta: number): void {
    const kit = this._kit;
    const on = this._controls();
    if (on && !this._armTold) {
      this._armTold = true;
      controlArm(controlArmName(this._thumb));
      if (this._thumb) controlReturn(this._stick.returnMode);
    }
    if (on && !this._fire && !this._thumb) this._build();
    this._fire?.setShown(on);
    this._fire?.update();
    this._stick.update(delta);
    this._spring?.update(time, on, this._stick.held, this._stick.grip, this._stick.thumbOffset);
    const coachOut = this._coach.update(
      time,
      on,
      this._stick.used,
      this._firePressed || this._thumb,
    );
    const tut = this._tut?.update(time, delta, on) ?? null;
    const demo = tut?.active ? tut : coachOut;
    this._tutOn = tut?.active ?? false;
    const demoOn = this._tutOn || this._coach.showing;
    if (demo.aim) kit.input.setAimOverride(demo.aim, true);
    else if (this._demoAim) kit.input.setAimOverride(null, true);
    this._demoAim = demo.aim !== null;
    const finger = on && (this.finger || demoOn);
    this._hero.setFinger(finger);
    if (this._stick.tapped) {
      this._stick.tapped = false;
      this._tapUntil = time + GRAB_TAP_FIRE_MS;
      kit.input.emit('blast');
    }
    kit.fire.holdToFire = finger;
    // One thumb: lifting stops the water at once (a tap's squirt is its own 320 ms, below).
    if (this._thumb) kit.fire.lingerMs = 0;
    // Before the stick has been used a finger aims above itself and a wall touch is the trigger.
    kit.input.touchLift = finger && !this._stick.used ? FINGER_LIFT_PX : 0;
    const wall = this._wallId >= 0 || time < this._tapUntil;
    const jet = demoOn && demo.jet;
    kit.fire.fireHeld =
      finger &&
      (kit.input.isSpaceDown() || (this._fire?.held ?? false) || wall || jet || this._thumbDown());
    this._enter(time);
    this._read.update(time, finger);
    this._aimLine(finger);
  }

  /** One thumb: the thumb is on the gun, so the trigger is held. */
  private _thumbDown(): boolean {
    return this._thumb && this._stick.held;
  }

  /** One thumb: the flowing aim newly landing on an instrument is a press (a blast: its kick, note, PERFECT on the beat and the chain all hang on it). */
  private _enter(time: number): void {
    if (!this._thumb) return;
    const spinners = this._kit.wall.spinners;
    const under = discUnder(
      this._kit.fire.hand,
      spinners.map((s) => ({ id: s.id, x: s.x, y: s.y, r: s.hitRadius })),
    );
    if (entryPress(this._entry, under, this._kit.fire.fireHeld, time) >= 0) {
      this._kit.input.emit('blast');
    }
  }

  private _aimLine(finger: boolean): void {
    const kit = this._kit;
    if (!finger || !kit.input.hasAimed()) return this._line.update({ x: 0, y: 0 }, null, false);
    const hand: Pt = kit.fire.hand;
    const targets = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y, r: s.hitRadius }));
    this._line.update(kit.gunSprite.getNozzleWorldPosition(), hand, isHitLanding(hand, targets));
  }

  private _destroy(): void {
    this._kit.scene.input.off('pointerdown', this._down, this);
    this._kit.scene.input.off('pointerup', this._up, this);
    this._kit.scene.input.off('pointerupoutside', this._up, this);
    this._coach.destroy();
    this._tut?.destroy();
    this._spring?.destroy();
    this._stick.destroy();
    this._hero.destroy();
    this._turret?.destroy();
    this._read.destroy();
    this._line.destroy();
    this._fire?.destroy();
    this._kit.input.extraHeld = null;
    this._kit.input.touchLift = 0;
  }
}
