/**
 * Makes the ghost seat read as a button for a mouse: a price pill behind its number, a lift under
 * the pointer, a pulse while the seat can be afforded, and a hit area just over the ring (a finger
 * keeps the generous one). A finger's ghost is exactly as it was.
 */

import type Phaser from 'phaser';

import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import {
  GHOST_HOVER_SCALE,
  GHOST_PULSE_MS,
  GHOST_PULSE_SCALE,
  HOVER_MS,
  PILL_PAD_X,
  PILL_PAD_Y,
  PILL_STEP,
} from './wallBuy.data';
import { ghostZoneRadius } from './wallBuyRules';

const PILL_OUTLINE = 3;

export class GhostLook {
  private _mouse = false;
  private _ready = false;
  private _hover = false;
  private _key = '';
  private _radius = 0;
  private _tween: Phaser.Tweens.Tween | null = null;
  private _pill: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _host: Phaser.GameObjects.Container,
    private readonly _zone: Phaser.GameObjects.Zone,
    private readonly _price: Phaser.GameObjects.Text,
  ) {
    _zone.on('pointerover', () => this._setHover(true));
    _zone.on('pointerout', () => this._setHover(false));
  }

  /** Mouse or finger, and whether the seat can be afforded. */
  setMode(mouse: boolean, ready: boolean): void {
    const changed = mouse !== this._mouse || ready !== this._ready;
    this._mouse = mouse;
    this._ready = ready;
    if (changed) {
      this._size();
      this.pill();
    }
    this._apply();
  }

  /** The hit radius for a ring of `radius` (also stored, so a mode change can resize the zone). */
  zoneRadius(radius: number): number {
    this._radius = radius;
    return ghostZoneRadius(radius, this._mouse);
  }

  /** The ghost moved or popped: forget the running tween so the next refresh starts the look again. */
  reset(): void {
    this._tween?.stop();
    this._tween = null;
    this._key = '';
  }

  /** The look again, after a pop's own tween ended. */
  settle(): void {
    this._key = '';
    this._apply();
  }

  /** The price text changed: the pill is redrawn behind it (or hidden for a finger). */
  pill(): void {
    this._pill?.destroy();
    this._pill = null;
    if (!this._mouse) return;
    const w = Math.ceil((this._price.width + PILL_PAD_X * 2) / PILL_STEP) * PILL_STEP;
    const h = Math.round(this._price.height + PILL_PAD_Y * 2);
    const key = `ghost-pill|${w}x${h}`;
    bakeGraphicsRect(this._scene, key, w / 2 + PILL_OUTLINE, h / 2 + PILL_OUTLINE, (g) => {
      g.fillStyle(this._ready ? COLOUR.mintGreen : COLOUR.cloud, 1).fillRoundedRect(
        -w / 2,
        -h / 2,
        w,
        h,
        h / 2,
      );
      g.lineStyle(PILL_OUTLINE, COLOUR.ink, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    });
    const image = addBaked(this._scene, key);
    image.setPosition(this._price.x, this._price.y + this._price.height / 2);
    this._host.add(image);
    this._host.moveTo(image, this._host.getIndex(this._price));
    this._pill = image;
  }

  private _size(): void {
    if (this._radius <= 0) return;
    const r = ghostZoneRadius(this._radius, this._mouse);
    this._zone.setSize(r * 2, r * 2);
  }

  private _setHover(on: boolean): void {
    if (this._hover === on) return;
    this._hover = on && this._mouse;
    this._apply();
  }

  private _apply(): void {
    const key = `${this._mouse}|${this._ready}|${this._hover}`;
    if (key === this._key) return;
    this._key = key;
    this._tween?.stop();
    this._tween = null;
    if (!this._mouse) {
      this._host.setScale(1);
      return;
    }
    if (this._hover) {
      this._tween = this._scene.tweens.add({
        targets: this._host,
        scale: GHOST_HOVER_SCALE,
        duration: HOVER_MS,
      });
    } else if (this._ready) {
      this._tween = this._scene.tweens.add({
        targets: this._host,
        scale: GHOST_PULSE_SCALE,
        duration: GHOST_PULSE_MS,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else {
      this._tween = this._scene.tweens.add({ targets: this._host, scale: 1, duration: HOVER_MS });
    }
  }
}
