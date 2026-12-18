/**
 * One Dry-ling on the stage: its painted picture, the ring of health round it, a flinch on every
 * hit, and for Sir Blowdry the warm cone and the disc that shows his reach. It knows nothing of
 * the band: `ShowDrylings` tells it where to go and reads its health. Water is counted in seconds:
 * a frame in which any stream landed takes that frame's length off, a tap takes a fixed part of a
 * second.
 */

import Phaser from 'phaser';

import { DRYLING_MOTION, HEALTH_RING, SIR_BLOWDRY } from '../../entities/dryling/dryling.data';
import { soakAfter } from '../../entities/dryling/drylingRules';
import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { widthAtHeight } from '../../utils/onDemandArt';
import { EASE } from '../../utils/tween';
import {
  CONE_BASE,
  DRYLING_ART,
  bakeDrylingArt,
  HEAT_BASE_RADIUS,
  RING_BASE_RADIUS,
} from './drylingArt';

/** What a Dry-ling is made from. */
export interface DrylingSpec {
  readonly pictureKey: string;
  readonly heightPx: number;
  /** Seconds of water that soak it. */
  readonly health: number;
  /** True for Sir Blowdry: a warm cone and a reach disc. */
  readonly warm: boolean;
  /** The distance between neighbouring instruments, for the size of his cone and reach. */
  readonly spacing: number;
}

const DEPTH = 55;
const HOVER_PX = 6;
const HOVER_RATE = 0.004;
const HIT_RADIUS_SCALE = 0.5;
const FLINCH_SCALE = 0.86;
const SPUTTER_SHAKE_PX = 8;

export class Dryling {
  readonly container: Phaser.GameObjects.Container;
  /** Seconds of water left. */
  health: number;
  /** Where it settles (the arrival flash goes here, not at the point it drops in from). */
  readonly landing: { readonly x: number; readonly y: number };
  private readonly _image: Phaser.GameObjects.Image;
  private readonly _pieces: Phaser.GameObjects.Image[] = [];
  private readonly _fixed: Phaser.GameObjects.Image[] = [];
  private _wet = false;
  private _touched = false;
  private _ageMs = 0;
  private _tapSeconds = 0;
  private _gone = false;
  private _baseScale = 1;
  private _hover = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly spec: DrylingSpec,
    x: number,
    y: number,
  ) {
    // The baked parts are shared and global: make sure they are alive when this one arrives.
    bakeDrylingArt(_scene);
    this.health = spec.health;
    this.landing = { x, y };
    const width = widthAtHeight(_scene, spec.pictureKey, spec.heightPx);
    this._image = _scene.add.image(0, 0, spec.pictureKey).setDisplaySize(width, spec.heightPx);
    this._baseScale = this._image.scaleX;
    const ringRadius = spec.heightPx * HEALTH_RING.radiusScale;
    const ringScale = ringRadius / RING_BASE_RADIUS;
    for (let i = 0; i < HEALTH_RING.pieces; i++) {
      const piece = addBaked(_scene, DRYLING_ART.ring)
        .setScale(BAKED_SCALE * ringScale)
        .setRotation(((Math.PI * 2) / HEALTH_RING.pieces) * i - Math.PI / 2);
      this._pieces.push(piece);
    }
    if (spec.warm) {
      const reach = SIR_BLOWDRY.reachSpacings * spec.spacing;
      const heat = addBaked(_scene, DRYLING_ART.heat).setScale(
        (BAKED_SCALE * reach) / HEAT_BASE_RADIUS,
      );
      const len = SIR_BLOWDRY.coneSpacings * spec.spacing;
      const k = (BAKED_SCALE * len) / CONE_BASE.length;
      // The cone points down from him into the wall.
      const cone = addBaked(_scene, DRYLING_ART.cone)
        .setRotation(Math.PI / 2)
        .setPosition(0, len / 2 + spec.heightPx * 0.2)
        .setScale(k, k);
      this._fixed.push(heat, cone);
      _scene.tweens.add({
        targets: cone,
        scaleX: k * (1 + SIR_BLOWDRY.conePulseShare),
        scaleY: k * (1 + SIR_BLOWDRY.conePulseShare * 2),
        alpha: { from: 1, to: 0.7 },
        duration: SIR_BLOWDRY.conePulseMs / 2,
        yoyo: true,
        repeat: -1,
        ease: EASE.standardOut,
      });
    }
    this.container = _scene.add
      .container(x, y, [...this._fixed, this._image, ...this._pieces])
      .setDepth(DEPTH);
  }

  get x(): number {
    return this.container.x;
  }

  get y(): number {
    return this.container.y;
  }

  /** How near a drop must come to land on it. */
  get hitRadius(): number {
    return this.spec.heightPx * HIT_RADIUS_SCALE;
  }

  /** How long it has been on stage, ms. */
  get ageMs(): number {
    return this._ageMs;
  }

  /** True once any water (a drop or a tap) has landed on it. */
  get touched(): boolean {
    return this._touched;
  }

  /** True once it has been soaked away (or taken off). */
  get gone(): boolean {
    return this._gone;
  }

  /** Whether a drop at (px, py) lands on it. */
  hits(px: number, py: number): boolean {
    return !this._gone && Math.hypot(px - this.x, py - this.y) < this.hitRadius;
  }

  /** A stream drop landed this frame. */
  wet(): void {
    this._wet = true;
    this._touched = true;
    this._flinch();
  }

  /** A tap landed: part of a second of water at once. */
  tap(seconds: number): void {
    this._tapSeconds += seconds;
    this._touched = true;
    this._flinch();
  }

  /** Slides it to (x, y) over `ms`. */
  glideTo(x: number, y: number, ms: number): void {
    this._scene.tweens.killTweensOf(this.container);
    this._scene.tweens.add({ targets: this.container, x, y, duration: ms, ease: EASE.standardOut });
  }

  /** It drops in from above (or pops, for a small one). */
  arrive(fromY: number): void {
    const to = this.container.y;
    this.container.setY(fromY).setAlpha(0);
    this._scene.tweens.add({
      targets: this.container,
      y: to,
      alpha: 1,
      duration: DRYLING_MOTION.arriveMs,
      ease: EASE.bouncy,
    });
  }

  /** One frame: takes its water off its health, bobs, and shows the ring. Returns true the frame it is soaked. */
  update(dtMs: number): boolean {
    if (this._gone) return false;
    this._ageMs += dtMs;
    this.health = soakAfter(this.health, dtMs / 1000, this._wet, this._tapSeconds);
    this._wet = false;
    this._tapSeconds = 0;
    this._hover += dtMs;
    this._image.setY(Math.sin(this._hover * HOVER_RATE) * HOVER_PX);
    const share = this.health / this.spec.health;
    const lit = Math.ceil(share * HEALTH_RING.pieces - 1e-6);
    this._pieces.forEach((piece, i) => piece.setVisible(i < lit));
    return this.health <= 0;
  }

  /** Sputters, shrinks and spins away; `done` follows. */
  soakedAway(done: () => void): void {
    if (this._gone) return;
    this._gone = true;
    this._pieces.forEach((piece) => piece.setVisible(false));
    const scene = this._scene;
    scene.tweens.killTweensOf(this.container);
    scene.tweens.killTweensOf(this._image);
    scene.tweens.add({
      targets: this._image,
      x: { from: -SPUTTER_SHAKE_PX, to: SPUTTER_SHAKE_PX },
      duration: 60,
      yoyo: true,
      repeat: 3,
    });
    scene.tweens.add({
      targets: this.container,
      scale: 0,
      angle: 540,
      alpha: 0,
      y: this.container.y - 40,
      duration: DRYLING_MOTION.leaveMs,
      delay: 240,
      ease: EASE.standardIn,
      onComplete: () => {
        done();
        this.destroy();
      },
    });
  }

  /** Takes it off the stage at once. */
  destroy(): void {
    this._gone = true;
    this._scene.tweens.killTweensOf(this.container);
    this._scene.tweens.killTweensOf(this._image);
    for (const part of this._fixed) this._scene.tweens.killTweensOf(part);
    this.container.destroy();
  }

  private _flinch(): void {
    if (this._gone) return;
    const scene = this._scene;
    scene.tweens.killTweensOf(this._image);
    this._image.setScale(this._baseScale);
    scene.tweens.add({
      targets: this._image,
      scaleX: this._baseScale * FLINCH_SCALE,
      scaleY: this._baseScale * FLINCH_SCALE,
      duration: DRYLING_MOTION.flinchMs / 2,
      yoyo: true,
      ease: EASE.standardOut,
    });
  }
}
