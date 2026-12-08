/**
 * One place on the map. The painted landmark is the place, so nothing covers it: a place is an
 * invisible round tap area plus small markers. An open place wears a pill of three stars under its
 * landmark; a locked one wears a padlock badge over it; the next place to play has a gold ring
 * around the landmark that breathes, and the selected place a Cloud ring that pops once. A pure
 * picture: the scene decides what is tapped.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { PILL_DROP, PLACE_SIZE } from './mapMarks';
import {
  LOCK_KEY,
  RING_CLOUD_KEY,
  RING_GOLD_KEY,
  ensurePillTexture,
  type PlaceLook,
} from './placeArt';
import { FOG_KEY, FOG_SIZE } from './placeArtGradients';
import { MapCaptive } from './MapCaptive';
import type { Point } from './mapRules';

/** A tap on a place counts within its round tap area. */
const TAP_REACH = PLACE_SIZE / 2;
/** The next place's ring breathes between 1 and this scale. */
const BREATHE_SCALE = 1.06;
const BREATHE_MS = 640;
/** The selected ring pops from this scale to 1. */
const RING_POP_FROM = 1.25;
const RING_POP_MS = 260;
const POP_MS = 420;
const FOG_THIN = 0.2;
const FOG_DEEP = 0.3;
const SHAKE_DEG = 9;
const SHAKE_MS = 60;

export class MapPlace {
  readonly container: Phaser.GameObjects.Container;
  private readonly _pill: Phaser.GameObjects.Image;
  private readonly _lock: Phaser.GameObjects.Image;
  private readonly _fog: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _ringHolder: Phaser.GameObjects.Container;
  private _breathing: Phaser.Tweens.Tween | null = null;
  private _look: PlaceLook;
  private _captive: MapCaptive | null = null;
  private _next = false;
  private _selected = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    readonly id: string,
    readonly x: number,
    readonly y: number,
    look: PlaceLook,
    stars: number,
  ) {
    this._look = look;
    this._ring = _scene.add.image(0, 0, RING_CLOUD_KEY).setScale(BAKED_SCALE);
    this._ringHolder = _scene.add.container(0, 0, [this._ring]).setVisible(false);
    this._pill = _scene.add
      .image(0, PILL_DROP, ensurePillTexture(_scene, stars))
      .setScale(BAKED_SCALE);
    this._fog = _scene.add
      .image(0, 0, FOG_KEY)
      .setDisplaySize(FOG_SIZE, FOG_SIZE)
      .setVisible(false);
    this._lock = _scene.add.image(0, 0, LOCK_KEY).setScale(BAKED_SCALE);
    this.container = _scene.add.container(x, y, [
      this._fog,
      this._ringHolder,
      this._pill,
      this._lock,
    ]);
    parent.add(this.container);
    this._apply(look);
  }

  /** What the place looks like now. */
  get look(): PlaceLook {
    return this._look;
  }

  /** True when a point in map space is on this place's tap area. */
  contains(px: number, py: number): boolean {
    return Math.hypot(px - this.x, py - this.y) <= TAP_REACH;
  }

  /** Changes the look and the stars shown: an opened place loses its padlock and gains its pill. */
  setLook(look: PlaceLook, stars: number): void {
    this._look = look;
    this._pill.setTexture(ensurePillTexture(this._scene, stars));
    this._apply(look);
  }

  /**
   * How deep in the mist a locked place lies: 0 none (an open place), 1 thin mist with the padlock (the
   * first locked place, the next to be won), 2 deep mist and no padlock (the places beyond: half seen).
   */
  setFog(level: 0 | 1 | 2): void {
    this._fog.setVisible(level > 0).setAlpha(level === 1 ? FOG_THIN : FOG_DEEP);
    this._lock.setVisible(this._look === 'locked' && level === 1);
  }

  /** The place's bandleader, locked in its cage and sketched, stands beside the landmark at `offset` from its point (or is taken away). */
  setCaptive(on: boolean, offset: Point): void {
    if (on === (this._captive !== null)) return;
    if (!on) {
      this._captive?.destroy();
      this._captive = null;
      return;
    }
    this._captive = new MapCaptive(this._scene, this.container, this.id, offset);
  }

  /** The next place to play wears the gold ring, which breathes. */
  setNext(next: boolean): void {
    this._next = next;
    this._showRing();
  }

  /** The selected place wears a Cloud ring (unless it is the next place), which pops once as it appears. */
  setSelected(selected: boolean): void {
    const pops = selected && !this._selected;
    this._selected = selected;
    this._showRing();
    if (!pops) return;
    this._ringHolder.setScale(RING_POP_FROM);
    this._scene.tweens.add({
      targets: this._ringHolder,
      scale: 1,
      duration: RING_POP_MS,
      ease: 'Back.Out',
    });
  }

  /** A pop: the place's markers spring in from nothing. */
  pop(): void {
    this.container.setScale(0);
    this._scene.tweens.add({
      targets: this.container,
      scale: 1,
      duration: POP_MS,
      ease: 'Back.Out',
    });
  }

  /** A locked place shakes its head (and its padlock, if it shows one) to say not yet. */
  shake(): void {
    this._scene.tweens.killTweensOf(this.container);
    this.container.setAngle(0);
    this._scene.tweens.add({
      targets: this.container,
      angle: SHAKE_DEG,
      duration: SHAKE_MS,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.container.setAngle(0),
    });
  }

  destroy(): void {
    this._breathing?.stop();
    this._captive?.destroy();
    this._captive = null;
    this._scene.tweens.killTweensOf([this._ringHolder, this.container]);
    this.container.destroy();
  }

  private _apply(look: PlaceLook): void {
    this._lock.setVisible(look === 'locked');
    this._pill.setVisible(look !== 'locked');
    if (look !== 'locked') this._fog.setVisible(false);
  }

  private _showRing(): void {
    const shown = this._next || this._selected;
    this._ringHolder.setVisible(shown);
    this._ring.setTexture(this._next ? RING_GOLD_KEY : RING_CLOUD_KEY);
    const breathe = this._next;
    if (breathe === (this._breathing !== null)) return;
    if (!breathe) {
      this._breathing?.stop();
      this._breathing = null;
      this._ring.setScale(BAKED_SCALE);
      return;
    }
    this._breathing = this._scene.tweens.add({
      targets: this._ring,
      scale: BAKED_SCALE * BREATHE_SCALE,
      duration: BREATHE_MS,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }
}
