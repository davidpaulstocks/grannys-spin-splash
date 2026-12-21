/**
 * hose/ (lane 2): point and it sprays. A mouse over the game sprays at once, a finger while it is
 * down and `HOSE_LINGER_MS` after; a press is a splash. No aim help, no clamp, no stick, no button.
 * Water is real particles drawn as the blaster's own jet; each shot lands where it was aimed and
 * the landing goes out on the bus. Water never lands inside the rig's floor circle.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import {
  WATER_PARTICLE_GRAVITY,
  WATER_PARTICLE_MAX_POOL,
  WATER_PARTICLE_SPEED,
} from '../../../config';
import type { GunDef } from '../../../entities/gun/gun.types';
import { FIRE_DENSITY_SCALE, BARREL_SPACING_PX } from '../../../entities/waterParticle/fireDensity';
import { paintedGun } from '../../../entities/waterParticle/paintLook';
import { activePaint } from '../../../entities/waterParticle/paintState';
import { spawnSplash } from '../../../entities/waterParticle/splashVFX';
import {
  WaterParticle,
  setLandingListener,
  setShotDip,
  setShotFlight,
} from '../../../entities/waterParticle/WaterParticle';
import { WaterJet } from '../../../entities/waterParticle/WaterJet';
import { view } from '../../../utils/view';
import { HOSE_LINGER_MS, SPLASH_GAP_MS, SPLASH_SOAK_S } from '../restore.data';
import { RESTORE_DEPTH } from '../restore.data';
import type { HosePort, Point, RestoreContext } from '../restore.types';
import {
  FALLBACK_MUZZLE_RISE_PX,
  LANDING_GRACE_MS,
  MAX_VOLLEYS_PER_FRAME,
  WATER_PAN_SPAN_PX,
} from './hose.data';
import {
  IDLE_FLOW,
  dueVolleys,
  insideFloor,
  landingCounts,
  liftedAim,
  nextFlow,
  panFor,
  secondsPerShot,
  splashAllowed,
  type FlowState,
} from './hoseRules';
import { KeySteer } from './KeySteer';
import { Reticle } from './Reticle';
import { RigKeeper } from './RigKeeper';

export class HoseControl implements HosePort {
  private _aim: Point = { x: view.centreX, y: view.centreY };
  private _flow: FlowState = IDLE_FLOW;
  private _gun: GunDef;
  private _paused = false;
  private _nextFireAt = 0;
  private _lastSplashAt = -1e9;
  private _now = 0;
  private readonly _pool: Phaser.GameObjects.Group;
  private readonly _jet: WaterJet;
  private readonly _reticle: Reticle;
  private readonly _keys: KeySteer;
  private readonly _rigs: RigKeeper;
  /** Where each shot in the air was meant to land (the pointer when it left the muzzle). */
  private readonly _meant = new WeakMap<WaterParticle, Point>();
  private readonly _onBlast = (): void => this._press();
  private readonly _onPause = (): void => {
    this._paused = true;
  };
  private readonly _onResume = (): void => {
    this._paused = false;
  };

  constructor(private readonly _ctx: RestoreContext) {
    this._gun = _ctx.run.blaster;
    const scene = _ctx.scene;
    this._pool = scene.add.group({
      classType: WaterParticle,
      maxSize: WATER_PARTICLE_MAX_POOL,
      runChildUpdate: true,
    });
    this._jet = new WaterJet(scene, this._pool);
    this._jet.setDepth(RESTORE_DEPTH.jet);
    this._reticle = new Reticle(scene);
    this._keys = new KeySteer(_ctx);
    this._rigs = new RigKeeper(_ctx);
  }

  get aim(): Point {
    return this._aim;
  }

  get flowing(): boolean {
    return this._flow.flowing;
  }

  start(): void {
    // The Concert may have left a depth profile or a dip behind: this scene's water is plain.
    setShotFlight(null);
    setShotDip(0);
    setLandingListener((p) => this._landed(p));
    waterSound.setBlaster(this._gun.projectile);
    this._ctx.input.touchLift = 0;
    this._ctx.input.on('blast', this._onBlast);
    this._ctx.bus.on('pause', this._onPause);
    this._ctx.bus.on('resume', this._onResume);
  }

  update(time: number, delta: number): void {
    this._now = time;
    this._keys.update(delta);
    const { input, run } = this._ctx;
    const touch = input.isTouchAim();
    // Before any input the rig points up the middle of the screen.
    this._aim = input.hasAimed() ? input.getPointer() : { x: view.centreX, y: view.centreY };
    this._flow = nextFlow(
      this._flow,
      {
        touch,
        down: input.isFireHeld(),
        hasAimed: input.hasAimed(),
        paused: this._paused,
        leaving: run.leaving,
      },
      time,
      HOSE_LINGER_MS,
    );
    this._rigs.update(this._aim);
    this._reticle.place(this._aim.x, this._aim.y, !touch && input.hasAimed() && !run.leaving);
    this._fire(time);
    waterSound.setFiring(this._flow.flowing);
    this._jet.update(time, this._muzzle(), this._flow.flowing, this._gun);
  }

  destroy(): void {
    const { input, bus } = this._ctx;
    setLandingListener(null);
    waterSound.setFiring(false);
    input.off('blast', this._onBlast);
    bus.off('pause', this._onPause);
    bus.off('resume', this._onResume);
    this._jet.destroy();
    this._keys.destroy();
    this._rigs.destroy();
    this._reticle.destroy();
    this._pool.destroy(true);
  }

  setBlaster(gun: GunDef): void {
    this._gun = gun;
    waterSound.setBlaster(gun.projectile);
  }

  /** Fires this frame's volleys while water runs and the aim is clear of the rig. */
  private _fire(time: number): void {
    if (!this._flow.flowing || insideFloor(this._aim, this._ctx.rigSlot.rig?.floor() ?? null)) {
      this._nextFireAt = time;
      return;
    }
    const interval = this._gun.interval / FIRE_DENSITY_SCALE;
    const due = dueVolleys(this._nextFireAt, time, interval, MAX_VOLLEYS_PER_FRAME);
    this._nextFireAt = due.nextAt;
    for (let i = 0; i < due.count; i++) this._volley();
  }

  /** One shot a barrel, each aimed so it ends on the pointer. */
  private _volley(): void {
    const gun = this._gun;
    const origin = this._muzzle();
    const meant = { x: this._aim.x, y: this._aim.y };
    const lifted = liftedAim(origin, meant, WATER_PARTICLE_SPEED, WATER_PARTICLE_GRAVITY);
    const dx = lifted.x - origin.x;
    const dy = lifted.y - origin.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const colour = paintedGun(gun, activePaint(), this._now).particleColour;
    for (let i = 0; i < gun.streams; i++) {
      const offset = (i - (gun.streams - 1) / 2) * (gun.barrelSpacing ?? BARREL_SPACING_PX);
      const particle = this._pool.get() as WaterParticle | null;
      if (!particle) return;
      particle.setAppearance(colour, gun.sz);
      particle.fire(
        origin.x - (dy / len) * offset,
        origin.y + (dx / len) * offset,
        lifted.x,
        lifted.y,
        null,
        0,
        i,
      );
      this._meant.set(particle, meant);
    }
  }

  /** A shot's flight ended: if water is still running, the colour goes where it was meant to. */
  private _landed(particle: WaterParticle): void {
    const meant = this._meant.get(particle);
    if (!meant || !landingCounts(this._flow, this._now, LANDING_GRACE_MS)) return;
    this._meant.delete(particle);
    spawnSplash(
      this._ctx.scene,
      meant.x,
      meant.y,
      paintedGun(this._gun, activePaint(), this._now).particleColour,
      RESTORE_DEPTH.splash,
    );
    this._ctx.bus.emit('land', {
      x: meant.x,
      y: meant.y,
      seconds: secondsPerShot(this._gun.interval / FIRE_DENSITY_SCALE, this._gun.streams),
      splash: false,
    });
  }

  /** A click, a tap or Space: the rig kicks and, if the aim is clear of the rig, a bigger blot lands at once. */
  private _press(): void {
    const { rigSlot, bus, scene } = this._ctx;
    if (this._paused || this._ctx.run.leaving) return;
    rigSlot.rig?.kick();
    this._reticle.pulse();
    const now = scene.time.now;
    if (!splashAllowed(now, this._lastSplashAt, SPLASH_GAP_MS)) return;
    if (insideFloor(this._aim, rigSlot.rig?.floor() ?? null)) return;
    this._lastSplashAt = now;
    const at = { x: this._aim.x, y: this._aim.y };
    spawnSplash(
      scene,
      at.x,
      at.y,
      paintedGun(this._gun, activePaint(), now).particleColour,
      RESTORE_DEPTH.splash,
    );
    waterSound.splash(panFor(at.x, view.centreX, WATER_PAN_SPAN_PX * 2));
    bus.emit('splash', at);
    bus.emit('land', { ...at, seconds: SPLASH_SOAK_S, splash: true });
  }

  /** Where the water leaves: the rig's muzzle, else the bottom centre of the screen. */
  private _muzzle(): Point {
    const rig = this._ctx.rigSlot.rig;
    return rig ? rig.muzzle() : { x: view.centreX, y: view.bottom - FALLBACK_MUZZLE_RISE_PX };
  }
}
