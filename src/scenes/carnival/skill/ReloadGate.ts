/**
 * The reload after every throw (rules in `reloadRules.ts`): a press while the pouch refills is kept if
 * it comes in the last moment (it throws the instant the pouch is full) and ignored otherwise, with the
 * pouch wobbling to say "not yet". Spamming taps throws no faster than the reload. A drag-back released
 * early is always kept: a pull is never lost. `?arm=skill:off` throws at once, as before.
 */

import type Phaser from 'phaser';

import type { LauncherId } from '../launchers/launcher.types';
import { gateActive, gateAirMs, gateBuffer, gateReadyAfter, gateReload } from '../rapidfire/rapidGate';
import { levelReload } from '../level/levelState';
import { skillOn } from './currentShot';
import { ReloadCue } from './ReloadCue';
import { pressFate, reloadMsFor, reloadShare, type PressFate } from './reloadRules';

export interface ReloadHost {
  launcherId(): LauncherId;
  /** The launcher's reload against its family's (the `pay` arm's ladder floor); absent: 1. */
  reloadMul?(): number;
  muzzle(): { x: number; y: number };
  tint(): number;
}

export class ReloadGate {
  private _readyAt = 0;
  private _ms = 0;
  /** The last throw, and the pouch's own refill after it, ms. */
  private _thrownAt = 0;
  private _reload = 0;
  private _pending: (() => void) | null = null;
  private _timer: Phaser.Time.TimerEvent | null = null;
  private readonly _cue: ReloadCue;
  private readonly _on = skillOn();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: ReloadHost,
  ) {
    this._cue = new ReloadCue(_scene);
  }

  /** The scene's clock, ms. */
  now(): number {
    return this._scene.time.now;
  }

  /** Whether a throw may leave now (the stream asks this every frame). */
  ready(now = this._scene.time.now): boolean {
    return !this._on || (now >= this._readyAt && gateAirMs() === 0);
  }

  /** How full the pouch is (0 just thrown, 1 ready); the desktop cursor's reload ring reads it. */
  share(now = this._scene.time.now): number {
    return this._on ? reloadShare(now, this._readyAt, this._ms) : 1;
  }

  /** Whether a press is waiting for the pouch (it throws the instant it is full). */
  get waiting(): boolean {
    return this._pending !== null;
  }

  /** A press wants to throw `fn`: now, when the pouch is full (`keep` always waits rather than ignore), or not at all. */
  request(fn: () => void, keep = false): PressFate {
    const now = this._scene.time.now;
    if (!this._on) {
      fn();
      return 'throw';
    }
    let fate = pressFate(now, Math.max(this._readyAt, now + gateAirMs()), gateBuffer());
    if (fate === 'ignore' && keep) fate = 'buffer';
    if (fate === 'throw') {
      this._pending = null;
      fn();
      this.thrown(now);
    } else if (fate === 'buffer') {
      this._pending = fn;
      this._timer?.remove(false);
      this._timer = this._scene.time.delayedCall(Math.max(0, this._readyAt - now), () => {
        this._timer = null;
        // The bomb is still up: `update` lets the press go when it is down.
        if (gateAirMs() > 0) return;
        const go = this._pending;
        this._pending = null;
        if (go) {
          go();
          this.thrown(this._scene.time.now);
        }
      });
    } else this._cue.refuse(this._scene.time.now);
    return fate;
  }

  /** A throw has just left: the pouch refills. */
  thrown(now = this._scene.time.now): void {
    if (!this._on) return;
    this._reload = gateReload(reloadMsFor(this._h.launcherId()) * (this._h.reloadMul?.() ?? 1) * levelReload());
    this._thrownAt = now;
    this._readyAt = gateReadyAfter(now, this._reload, gateAirMs());
    this._ms = this._readyAt - now;
  }

  /** Per frame: the pouch's refilling picture. */
  update(now: number): void {
    if (!this._on) return;
    this._down(now);
    this._cue.show(
      this._h.muzzle(),
      this._h.tint(),
      reloadShare(now, this._readyAt, this._ms),
      now,
    );
  }

  /** One bomb a throw: the pouch waits for the bomb in the air, and no longer than that. */
  private _down(now: number): void {
    if (!gateActive() || gateAirMs() > 0) return;
    if (this._thrownAt + this._reload < this._readyAt)
      this._readyAt = Math.max(now, this._thrownAt + this._reload);
    if (!this._pending || now < this._readyAt) return;
    this._readyAt = now + 1;
    this.refill(now);
  }

  /** A caught boomerang: the pouch is full at once (a press waiting for it throws now). */
  refill(now = this._scene.time.now): void {
    if (!this._on || now >= this._readyAt) return;
    this._readyAt = now;
    const go = this._pending;
    this._pending = null;
    this._timer?.remove(false);
    this._timer = null;
    if (go) {
      go();
      this.thrown(now);
    }
  }

  /** A new round or world: nothing waits, the pouch is full. */
  clear(): void {
    this._pending = null;
    this._timer?.remove(false);
    this._timer = null;
    this._readyAt = 0;
  }

  destroy(): void {
    this.clear();
    this._cue.destroy();
  }
}
