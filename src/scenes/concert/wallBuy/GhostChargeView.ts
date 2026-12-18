/**
 * What the ghost seat shows while water lands on it: a thick gold ring that fills as it charges, a
 * mint ring while the aim is on a seat that can be bought, droplets where water lands, and, short
 * of coins, a wobble with the price flashing. Everything is a baked picture on one overlay that
 * rides on the ghost.
 */

import Phaser from 'phaser';

import { spawnSplash } from '../../../entities/waterParticle/splashVFX';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import type { GhostSeat } from '../GhostSeat';
import { chargeStep } from './ghostCharge';
import {
  GHOST_CHARGE_PX,
  GHOST_CHARGE_STEPS,
  GHOST_LOCK_FLASH_MS,
  GHOST_LOCK_GAP,
  GHOST_LOCK_PX,
  GHOST_PRICE_FLASH_MS,
  GHOST_PRICE_FLASH_SCALE,
  GHOST_SHORT_GAP_MS,
  GHOST_SPLASH_GAP_MS,
  GHOST_WOBBLE_DEG,
  GHOST_WOBBLE_MS,
} from './ghostCharge.data';

const TOP = -Math.PI / 2;
const PAD = 4;
const SPLASH_DEPTH = 22;

export class GhostChargeView {
  private readonly _overlay: Phaser.GameObjects.Container;
  private _arc: Phaser.GameObjects.Image | null = null;
  private _lock: Phaser.GameObjects.Image | null = null;
  private _radius = 0;
  private _step = 0;
  private _splashAt = 0;
  private _shortAt = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _seat: GhostSeat,
  ) {
    this._overlay = _scene.add.container(0, 0);
    _seat.setOverlay(this._overlay);
  }

  /** One frame: the ring's fill and the lock ring. */
  update(share: number, locked: boolean): void {
    const radius = this._seat.home?.radius ?? 0;
    if (radius <= 0) return;
    if (radius !== this._radius) this._rebuild(radius);
    const step = chargeStep(share, GHOST_CHARGE_STEPS);
    if (step !== this._step) this._setStep(step);
    this._lock?.setVisible(locked && this._scene.tweens.getTweensOf(this._lock).length === 0);
  }

  /** Water landed at (x, y): a few droplets, not on every shot. */
  splash(x: number, y: number): void {
    const now = this._scene.time.now;
    if (now - this._splashAt < GHOST_SPLASH_GAP_MS) return;
    this._splashAt = now;
    spawnSplash(this._scene, x, y, COLOUR.waterBlue, SPLASH_DEPTH);
  }

  /** Short of coins: the ghost wobbles, its price swells and the lock ring flashes red once. */
  wobble(): void {
    const now = this._scene.time.now;
    if (now - this._shortAt < GHOST_SHORT_GAP_MS) return;
    this._shortAt = now;
    const seat = this._seat;
    this._scene.tweens.add({
      targets: seat,
      angle: { from: -GHOST_WOBBLE_DEG, to: GHOST_WOBBLE_DEG },
      duration: GHOST_WOBBLE_MS,
      yoyo: true,
      repeat: 2,
      onComplete: () => seat.setAngle(0),
    });
    const price = seat.priceLabel;
    price.setColor(COLOUR_HEX.danger);
    this._scene.tweens.add({
      targets: price,
      scale: GHOST_PRICE_FLASH_SCALE,
      duration: GHOST_PRICE_FLASH_MS,
      yoyo: true,
      onComplete: () => price.setColor(COLOUR_HEX.ink).setScale(1),
    });
    const lock = this._lock;
    if (!lock) return;
    lock.setTint(COLOUR.danger).setVisible(true);
    this._scene.tweens.add({
      targets: lock,
      alpha: { from: 1, to: 0 },
      duration: GHOST_LOCK_FLASH_MS,
      onComplete: () => lock.clearTint().setAlpha(1).setVisible(false),
    });
  }

  /** Takes it all away. */
  destroy(): void {
    this._overlay.destroy();
  }

  private _rebuild(radius: number): void {
    this._radius = radius;
    this._arc?.destroy();
    this._arc = null;
    this._step = 0;
    this._lock?.destroy();
    const lockR = Math.round(radius + GHOST_LOCK_GAP);
    const key = `ghost-lock|${lockR}`;
    bakeGraphics(this._scene, key, lockR + GHOST_LOCK_PX + PAD, (g) => {
      g.lineStyle(GHOST_LOCK_PX + 3, COLOUR.ink, 0.5).strokeCircle(0, 0, lockR);
      g.lineStyle(GHOST_LOCK_PX, COLOUR.mintGreen, 1).strokeCircle(0, 0, lockR);
    });
    this._lock = addBaked(this._scene, key).setVisible(false);
    this._overlay.add(this._lock);
  }

  private _setStep(step: number): void {
    this._step = step;
    this._arc?.destroy();
    this._arc = null;
    if (step <= 0) return;
    const radius = Math.round(this._radius);
    const key = `ghost-charge|${radius}|${step}`;
    bakeGraphics(this._scene, key, radius + GHOST_CHARGE_PX + PAD, (g) => {
      const end = TOP + (Math.PI * 2 * step) / GHOST_CHARGE_STEPS;
      g.lineStyle(GHOST_CHARGE_PX + 4, COLOUR.ink, 0.6);
      g.beginPath().arc(0, 0, radius, TOP, end).strokePath();
      g.lineStyle(GHOST_CHARGE_PX, COLOUR.sunnyGold, 1);
      g.beginPath().arc(0, 0, radius, TOP, end).strokePath();
    });
    this._arc = addBaked(this._scene, key);
    this._overlay.addAt(this._arc, 0);
  }
}
