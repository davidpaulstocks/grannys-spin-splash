/**
 * The Concert's phone and tablet controls: you stand behind a big arcade gun (owner, 2026-12-19:
 * a finger on the target hides the jet). One thumb GRABS the gun anywhere in the lower part of the
 * screen and drags it (relative, like a turret: touch/TouchGrabAim.ts); the other holds a big FIRE
 * button (held is a jet, a tap a squirt), and the water flows only on the trigger. Until the first
 * drag, tapping the wall aims a reticle drawn 90 px above the finger and squirts, and a painted
 * hand shows "drag the gun", then FIRE. A mouse is untouched: its water flows by itself as before.
 */

import { controlUsed } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { readDeviceFacts, wantsTouchControls } from '../../../ui/touchControls';
import { AimLine } from '../../show/pressure/AimLine';
import { FireButton } from '../../show/pressure/FireButton';
import { Pressure } from '../../show/pressure/Pressure';
import type { ConcertKit } from '../concertKit.types';
import { TeachHand } from '../teach/TeachHand';
import { FlightRead } from './FlightRead';
import { GrabHint } from './GrabHint';
import { GunHero } from './GunHero';
import { TouchGrabAim } from './TouchGrabAim';
import { TurretMount } from './TurretMount';
import { turretViewOn } from './turretView';
import {
  FINGER_LIFT_PX,
  GRAB_TAP_FIRE_MS,
  HINT_FIRST_MS,
  HINT_REST_MS,
  HINT_SHOW_MS,
} from './touch.data';
import { hintStage, hintVisible, isHitLanding, type Pt } from './touchRules';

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
  private _hand: TeachHand | GrabHint | null = null;
  private _hintFor: 'grab' | 'fire' | null = null;
  private _openedAt: number;
  private _tapUntil = 0;

  constructor(
    private readonly _kit: ConcertKit,
    gunColour: number,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._stick = new TouchGrabAim(
      _kit,
      () => this._controls(),
      () => controlUsed('stick', true),
    );
    this._hero = new GunHero(_kit);
    this._turret = turretViewOn(scene.game) ? new TurretMount(_kit) : null;
    this._read = new FlightRead(_kit, gunColour);
    this._line = new AimLine(scene);
    _kit.input.extraHeld = () => this._fire?.held ?? false;
    // A touch on the bare wall (not the stick's corner, not a button) is the fallback aim and squirt.
    _kit.input.on('blast', () => this.finger && this._controls() && this._hero.squirt());
    scene.input.on('pointerdown', this._down, this);
    scene.input.on('pointerup', this._up, this);
    scene.input.on('pointerupoutside', this._up, this);
    scene.events.once('shutdown', () => this._destroy());
  }

  /** True while a finger is the player (a mouse after it takes the aim back, and the Concert plays as on desktop). */
  get finger(): boolean {
    return this._kit.input.isTouchAim();
  }

  /** The controls are on screen: a handheld, a phone-shaped frame or a finger in use. */
  private _controls(): boolean {
    return wantsTouchControls(readDeviceFacts(this._kit.scene.game), this.finger);
  }

  /** True when the touch controls own the screen, so the desktop teaching hand stays away. */
  get handled(): boolean {
    return this._controls() && this.finger;
  }

  private _down(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (!p.wasTouch || this._wallId >= 0 || over.length > 0) return;
    if (this._kit.input.stickRegion?.(p.worldX, p.worldY)) return;
    this._wallId = p.id;
    if (!this._wallTold) {
      this._wallTold = true;
      controlUsed('wall', true);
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
        if (!this._firePressed) controlUsed('button', true);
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
    if (on && !this._fire) this._build();
    this._fire?.setShown(on);
    this._fire?.update();
    this._stick.update(delta);
    const finger = on && this.finger;
    this._hero.setFinger(finger);
    if (this._stick.tapped) {
      this._stick.tapped = false;
      this._tapUntil = time + GRAB_TAP_FIRE_MS;
      kit.input.emit('blast');
    }
    kit.fire.holdToFire = finger;
    // Before the stick has been used a finger aims above itself and a wall touch is the trigger.
    kit.input.touchLift = finger && !this._stick.used ? FINGER_LIFT_PX : 0;
    const wall = this._wallId >= 0 || time < this._tapUntil;
    kit.fire.fireHeld = finger && (kit.input.isSpaceDown() || (this._fire?.held ?? false) || wall);
    this._read.update(time, finger);
    this._aimLine(finger);
    this._hint(time, finger);
  }

  private _aimLine(finger: boolean): void {
    const kit = this._kit;
    if (!finger || !kit.input.hasAimed()) return this._line.update({ x: 0, y: 0 }, null, false);
    const hand: Pt = kit.fire.hand;
    const targets = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y, r: s.hitRadius }));
    this._line.update(kit.gunSprite.getNozzleWorldPosition(), hand, isHitLanding(hand, targets));
  }

  private _hint(time: number, finger: boolean): void {
    const bought = saveManager.load().teachDone.length > 0;
    const stage = hintStage({
      finger,
      bought,
      grabUsed: this._stick.used,
      firePressed: this._firePressed,
    });
    const visible =
      stage !== null &&
      hintVisible(time - this._openedAt, HINT_FIRST_MS, HINT_SHOW_MS, HINT_REST_MS);
    if (!visible || stage !== this._hintFor) {
      this._hand?.stop();
      this._hand = null;
      this._hintFor = null;
    }
    if (visible && stage && !this._hand) {
      this._hintFor = stage;
      this._hand =
        stage === 'grab'
          ? new GrabHint(this._kit.scene, this._stick.gunSpot)
          : new TeachHand(this._kit.scene, () => this._fire?.centre ?? null, false);
    }
  }

  private _destroy(): void {
    this._kit.scene.input.off('pointerdown', this._down, this);
    this._kit.scene.input.off('pointerup', this._up, this);
    this._kit.scene.input.off('pointerupoutside', this._up, this);
    this._hand?.stop();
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
