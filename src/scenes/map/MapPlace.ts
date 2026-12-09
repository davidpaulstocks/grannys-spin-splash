/**
 * One place on the map. The painted landmark is the place, so nothing covers it: a place is an
 * invisible round tap area plus small markers, one set for each of its three states
 * (`placeStates.ts`): a done place wears a tick and a pill of the stars it earned; the next place
 * wears only the gold ring around its landmark, which breathes (no stars at all); a place for later
 * wears a padlock. The selected done place wears a Cloud ring that pops once. A pure picture: the
 * scene decides what is tapped.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { PILL_DROP, PLACE_SIZE } from './mapMarks';
import { LOCK_KEY, RING_CLOUD_KEY, RING_GOLD_KEY, TICK_KEY, ensurePillTexture } from './placeArt';
import { wearsPadlock, wearsStars, type PlaceLook } from './placeStates';
import { MapCaptive, type CaptiveKind } from './MapCaptive';
import type { Point } from './mapRules';

/** A tap on a place counts within its round tap area. */
const TAP_REACH = PLACE_SIZE / 2;
/** The next place's ring breathes between 1 and this scale. */
const BREATHE_SCALE = 1.1;
/** The tick badge sits on the landmark's upper right. */
const TICK_SPOT = PLACE_SIZE * 0.36;
const BREATHE_MS = 640;
/** The selected ring pops from this scale to 1. */
const RING_POP_FROM = 1.25;
const RING_POP_MS = 260;
const POP_MS = 420;
const SHAKE_DEG = 18;
const SHAKE_MS = 60;

export class MapPlace {
  readonly container: Phaser.GameObjects.Container;
  private readonly _pill: Phaser.GameObjects.Image;
  private readonly _lock: Phaser.GameObjects.Image;
  private readonly _tick: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _ringHolder: Phaser.GameObjects.Container;
  private _breathing: Phaser.Tweens.Tween | null = null;
  private _look: PlaceLook;
  private _captive: MapCaptive | null = null;
  private _kind: CaptiveKind = 'cage';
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
    this._tick = _scene.add.image(TICK_SPOT, -TICK_SPOT, TICK_KEY).setScale(BAKED_SCALE);
    this._lock = _scene.add.image(0, 0, LOCK_KEY).setScale(BAKED_SCALE);
    this.container = _scene.add.container(x, y, [
      this._ringHolder,
      this._pill,
      this._tick,
      this._lock,
    ]);
    parent.add(this.container);
    this._apply(look, stars);
  }

  /** What the place looks like now. */
  get look(): PlaceLook {
    return this._look;
  }

  /** True when a point in map space is on this place's tap area. */
  contains(px: number, py: number): boolean {
    return Math.hypot(px - this.x, py - this.y) <= TAP_REACH;
  }

  /** Changes the look and the stars shown: a place restored gains its tick and pill, one opened loses its padlock. */
  setLook(look: PlaceLook, stars: number): void {
    this._look = look;
    this._pill.setTexture(ensurePillTexture(this._scene, stars));
    this._apply(look, stars);
  }

  /** Whether a bandleader stands in a cage beside the place now. */
  get hasCaptive(): boolean {
    return this._captive !== null;
  }

  /**
   * The place's bandleader, locked in its cage and sketched, stands beside the landmark at `offset`
   * from its point (or is taken away: a teased one fades out). A `cage` rattles now and then; a
   * `tease` fades in, rattles once and fades away again. `stars` (a passed place whose leader is
   * still caged) adds the Heat Orange pulse and the stars-so-far badge.
   */
  setCaptive(
    on: boolean,
    offset: Point,
    kind: CaptiveKind = 'cage',
    stars: number | null = null,
  ): void {
    if (on && this._captive && this._kind === kind) return;
    if (this._captive) {
      if (this._kind === 'tease') this._captive.fadeOut();
      else this._captive.destroy();
      this._captive = null;
    }
    if (!on) return;
    this._kind = kind;
    this._captive = new MapCaptive(this._scene, this.container, this.id, offset, kind, stars);
  }

  /** The next place to play wears the gold ring, which breathes (the only place that does). */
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

  /** A place for later wobbles its padlock to say not yet. */
  shake(): void {
    this._scene.tweens.killTweensOf(this._lock);
    this._lock.setAngle(0);
    this._scene.tweens.add({
      targets: this._lock,
      angle: SHAKE_DEG,
      duration: SHAKE_MS,
      yoyo: true,
      repeat: 2,
      onComplete: () => this._lock.setAngle(0),
    });
  }

  destroy(): void {
    this._breathing?.stop();
    this._captive?.destroy();
    this._captive = null;
    this._scene.tweens.killTweensOf([this._ringHolder, this.container, this._lock]);
    this.container.destroy();
  }

  private _apply(look: PlaceLook, stars: number): void {
    this._lock.setVisible(wearsPadlock(look));
    this._pill.setVisible(wearsStars(look, stars));
    this._tick.setVisible(look === 'done');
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
