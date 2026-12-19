/**
 * The ghost seat as a water target: wires the port (water, presses and the aim) to the look of the
 * charge and to the purchase. The buy bar attaches each new ghost, refreshes this a few times a
 * second with whether the seat can be bought, and updates it every frame.
 *
 * Arrival is a short skill moment: when the price is met the ghost unlocks (a chime, the glow) and
 * drifts about its place for a few seconds, slow and big at first; one hit catches the musician
 * (a bullseye or an on-beat hit is a perfect catch). If it is not caught it settles and a plain hit
 * still buys it. Waiting is play: the arc pulses whenever it takes a step of the coins.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { leadGain } from '../../../entities/waterParticle/leadAim';
import { COLOUR_HEX } from '../../../utils/colour';
import { popText } from '../motion/wave/waveFx';
import type { GhostSeat } from '../GhostSeat';
import { chargeStep } from './ghostCharge';
import { ARC_PULSE_MS, ARC_PULSE_SCALE, CATCH_LOOKAHEAD_S } from './ghostCatch.data';
import { catchOffset, catchOn, catchParams, isPerfectCatch, type CatchParams } from './ghostCatch';
import { GHOST_CHARGE_STEPS } from './ghostCharge.data';
import { zoneOfHit, type BullseyeZone } from './bullseyeRules';
import { GhostChargeView } from './GhostChargeView';
import { growthScale, hitRadius, nextUnhit } from './targetGrowth';
import type { GhostPort } from './GhostPort';

const PERFECT_TEXT_RISE_PX = 60;

/** How a catch ended. */
export type CatchResult = 'catch' | 'perfect';

export class GhostBuy {
  private _view: GhostChargeView | null = null;
  private _seat: GhostSeat | null = null;
  private _affordable = false;
  private _open = false;
  private _bought = 0;
  private _finger = false;
  private _catch: { params: CatchParams; startedAt: number } | null = null;
  private _target: { x: number; y: number; radius: number } | null = null;
  private _result: CatchResult | null = null;
  private _zone: BullseyeZone | null = null;
  private _step = 0;
  /** How long the target has stood buyable and unhit, ms. */
  private _unhitMs = 0;
  private _grown = 1;

  /**
   * @param port where the kit's water, presses and aim meet the ghost
   * @param onBuy the ring filled (or the catch was made): buy the musician
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _port: GhostPort,
    private readonly _onBuy: () => void,
  ) {
    _port.onFull = () => this._caught();
    _port.onSplash = (x, y) => this._view?.splash(x, y);
    _port.onShort = () => this._view?.wobble();
  }

  /** A new ghost seat stands on the wall (the first, or after the window changed). */
  attach(seat: GhostSeat): void {
    this._view?.destroy();
    this._seat = seat;
    this._view = new GhostChargeView(this._scene, seat);
    this._catch = null;
  }

  /** How a catch ended, once, for the buy bar's bonus (null when the seat was bought another way). */
  takeResult(): CatchResult | null {
    const r = this._result;
    this._result = null;
    return r;
  }

  /** The zone of the hit that bought the seat, once (null when it was bought another way): measured against the real crosshair. */
  takeZone(): BullseyeZone | null {
    const z = this._zone;
    this._zone = null;
    return z;
  }

  /**
   * The seat's state a few times a second: on the wall or not, whether it can be bought now, how
   * many musicians have been bought so far in the place, and how much of the price the bank holds.
   */
  refresh(
    open: boolean,
    affordable: boolean,
    bought: number,
    share: number,
    finger: boolean,
  ): void {
    const waiting = this._seat?.waiting ?? false;
    const was = this._affordable;
    this._open = open && !waiting;
    this._affordable = open && affordable && !waiting;
    this._bought = bought;
    this._finger = finger;
    if (this._affordable && !was) this._unlock();
    if (!this._affordable) this._catch = null;
    const step = chargeStep(share, GHOST_CHARGE_STEPS);
    if (step > this._step && !this._affordable) this._pulse();
    this._step = step;
    this._port.set(this._open ? this._home() : null, this._affordable);
    this._port.catching = this._catch !== null;
  }

  /** A tap or click on the ghost: buys at once when the seat can be bought, otherwise it only wobbles. */
  tapped(): void {
    if (this._seat?.waiting) return;
    if (this._affordable) {
      this._port.lastHit = null;
      this._caught();
    } else this._view?.wobble();
  }

  /** One frame: the drift, then the port and the ring. */
  update(deltaMs: number): void {
    this._unhitMs = nextUnhit(this._unhitMs, this._affordable, deltaMs);
    this._drift();
    this._port.update(deltaMs);
    this._view?.update(this._port.share, this._port.locked);
  }

  /** A purchase went through: the ring starts empty again. */
  reset(): void {
    this._port.reset();
    this._catch = null;
    this._unhitMs = 0;
    this._grown = 1;
    this._port.lead = { x: 0, y: 0 };
  }

  /** Takes it away. */
  destroy(): void {
    this._view?.destroy();
    this._view = null;
  }

  private _home(): { x: number; y: number; radius: number } | null {
    const t = this._target ?? this._seat?.home ?? null;
    if (!t) return null;
    // A thumb that keeps missing gets a bigger target to hit, and any touch within 1.5x its drawn radius counts.
    const reach = hitRadius(t.radius, this._grown, this._finger);
    return reach > t.radius ? { ...t, radius: reach } : t;
  }

  /** The price was met: a chime, and the ghost starts to drift. */
  private _unlock(): void {
    const home = this._seat?.home;
    if (!home) return;
    audioOrchestra.accent('powerup');
    this._catch = {
      params: catchParams(this._bought, home.radius, this._finger),
      startedAt: this._scene.time.now,
    };
  }

  /** The catch was made (a shot landed, or a press): perfect when it was dead centre or on the beat. */
  private _caught(): void {
    const c = this._catch;
    const t = this._target ?? this._seat?.home;
    const hit = this._port.lastHit;
    const seat = this._seat;
    if (t && seat)
      this._zone = zoneOfHit(this._port.hand() ?? hit, seat.point, seat.home?.radius ?? t.radius);
    if (c && t) {
      const perfect =
        hit !== null &&
        isPerfectCatch(Math.hypot(hit.x - t.x, hit.y - t.y), t.radius, audioOrchestra.beatPhase());
      this._result = perfect ? 'perfect' : 'catch';
    }
    this._onBuy();
  }

  private _drift(): void {
    const seat = this._seat;
    const home = seat?.home;
    if (!seat || !home) return;
    const c = this._catch;
    const ms = c ? this._scene.time.now - c.startedAt : -1;
    this._grow(seat);
    if (!c || !catchOn(ms)) {
      if (c) this._catch = null;
      this._target = null;
      this._port.lead = { x: 0, y: 0 };
      if (this._affordable) seat.setPosition(home.x, home.y);
      return;
    }
    const now = catchOffset(c.params, ms);
    const ahead = catchOffset(c.params, ms + CATCH_LOOKAHEAD_S * 1000 * leadGain());
    seat.setPosition(home.x + now.dx, home.y + now.dy);
    this._target = {
      x: home.x + now.dx,
      y: home.y + now.dy,
      radius: home.radius * c.params.radiusScale,
    };
    this._port.lead = { x: ahead.dx - now.dx, y: ahead.dy - now.dy };
    this._port.set(this._target, this._affordable);
    this._port.catching = true;
  }

  /** The target swells for a finger that keeps missing it (unless a purchase pop or pulse is playing on it). */
  private _grow(seat: GhostSeat): void {
    const scale = growthScale(this._unhitMs, this._finger);
    if (scale === this._grown) return;
    this._grown = scale;
    if (!this._scene.tweens.isTweening(seat)) seat.setScale(scale);
  }

  /** The words and the cheer of a perfect catch at `at`. */
  perfectFx(at: { x: number; y: number }): void {
    popText(
      this._scene,
      at.x,
      at.y - PERFECT_TEXT_RISE_PX,
      'PERFECT CATCH!',
      COLOUR_HEX.sunnyGold,
      true,
    );
    audioOrchestra.accent('cheer');
  }

  /** A little bump of the whole ghost as the arc takes a step (a coin has landed in it). */
  private _pulse(): void {
    const seat = this._seat;
    if (!seat || this._scene.tweens.isTweening(seat)) return;
    this._scene.tweens.add({
      targets: seat,
      scale: ARC_PULSE_SCALE,
      duration: ARC_PULSE_MS,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }
}
