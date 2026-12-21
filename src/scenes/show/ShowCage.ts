/**
 * The bandleader's cage in the Show: a back layer (floor and far bars), a front layer (near bars,
 * the ring on top, and three golden padlocks hanging on it) and, between them, the creature
 * (`ShowLeader` puts it there). The cage can shatter into pieces (`climax/CageShatter`). The padlocks are the show's three acts:
 * they glint in turn as the show opens, and each act won takes its padlock off for the big moment
 * (`climax/ShowClimax`) to break. Pictures come from `cageArt` (painted, or baked stand-ins).
 */

import Phaser from 'phaser';

import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { EASE } from '../../utils/tween';
import { CAGE_FX_KEY as KEY, bakeCageFx, cageKeys, type CageKeys } from './cageArt';
import {
  BEAT_SHAKE_DEG,
  CAGE_GLINT_GAP_MS,
  CAGE_GLINT_MS,
  CAGE_BURST_MS,
  CAGE_RATTLE_MS,
  DOOR_ALPHA,
  DOOR_SLIDE_SHARE,
  PADLOCK_ASPECT,
  PADLOCK_HEIGHT_SHARE,
  RATTLE_DEG,
  padlockSpot,
  type Pt,
} from './cageRules';

const BACK_DEPTH = 19;
const FRONT_DEPTH = 21;
const SPARK_DEPTH = 210;
/** The front layer stands this far over the back one when the cage is drawn at a chosen depth. */
const FRONT_DEPTH_STEP = 0.2;

/** A padlock taken off the cage: its picture's key, its place in the scene and its size. */
export interface PadlockPicture {
  readonly key: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** What breaking the cage into pieces needs: its two layers' pictures and where the cage stands. */
export interface CageShatterInfo {
  readonly layers: readonly string[];
  readonly box: CageBox;
}

/** Where the cage stands and how big. */
export interface CageBox {
  /** The bottom centre. */
  readonly x: number;
  readonly footY: number;
  readonly width: number;
  readonly height: number;
}

/** One layer: two halves of a picture in a container. */
function halves(
  scene: Phaser.Scene,
  key: string,
  box: CageBox,
): readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image] {
  const source = scene.textures.get(key).getSourceImage();
  const make = (left: boolean): Phaser.GameObjects.Image =>
    scene.add
      .image(0, 0, key)
      .setOrigin(0.5, 1)
      .setDisplaySize(box.width, box.height)
      .setCrop(left ? 0 : source.width / 2, 0, source.width / 2, source.height);
  return [make(true), make(false)];
}

export class ShowCage {
  private readonly _back: Phaser.GameObjects.Container;
  private readonly _front: Phaser.GameObjects.Container;
  private readonly _backHalves: readonly Phaser.GameObjects.Image[];
  private readonly _frontHalves: readonly Phaser.GameObjects.Image[];
  private readonly _locks: Phaser.GameObjects.Image[] = [];
  private readonly _open = [false, false, false];
  private _burst = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _box: CageBox,
    readonly keys: CageKeys = cageKeys(_scene),
  ) {
    bakeCageFx(_scene);
    this._backHalves = halves(_scene, keys.back, _box);
    this._frontHalves = halves(_scene, keys.front, _box);
    this._back = _scene.add
      .container(_box.x, _box.footY, [...this._backHalves])
      .setDepth(BACK_DEPTH);
    const lockH = _box.height * PADLOCK_HEIGHT_SHARE;
    for (let i = 0; i < this._open.length; i += 1) {
      const at = padlockSpot(i, _box.width, _box.height);
      this._locks.push(
        _scene.add.image(at.x, at.y, keys.padlock).setDisplaySize(lockH * PADLOCK_ASPECT, lockH),
      );
    }
    this._front = _scene.add
      .container(_box.x, _box.footY, [...this._frontHalves, ...this._locks])
      .setDepth(FRONT_DEPTH);
  }

  /** How many padlocks are still on. */
  get locked(): number {
    return this._open.filter((o) => !o).length;
  }

  /** The point padlock `i` hangs at, in the scene's space. */
  lockPoint(i: number): Pt {
    const at = padlockSpot(i, this._box.width, this._box.height);
    return { x: this._box.x + at.x, y: this._box.footY + at.y };
  }

  /** Draws the cage at `depth`: its back layer there, its front layer just over the creature between them. */
  setDepth(depth: number): void {
    this._back.setDepth(depth);
    this._front.setDepth(depth + FRONT_DEPTH_STEP);
  }

  /** The doors swing open: the front layer's two halves slide apart and turn see-through, the padlocks stay gone. */
  openDoors(): void {
    const reach = this._box.width * DOOR_SLIDE_SHARE;
    this._frontHalves.forEach((half, i) => {
      this._scene.tweens.add({
        targets: half,
        x: i === 0 ? -reach : reach,
        alpha: DOOR_ALPHA,
        duration: CAGE_BURST_MS / 2,
        ease: EASE.standardOut,
      });
    });
  }

  /** The cage rattles: leans left and right a few times, `degrees` each way. */
  rattle(times = 3, degrees = RATTLE_DEG): void {
    this._scene.tweens.killTweensOf([this._back, this._front]);
    this._back.setAngle(0);
    this._front.setAngle(0);
    this._scene.tweens.add({
      targets: [this._back, this._front],
      angle: degrees,
      duration: CAGE_RATTLE_MS,
      yoyo: true,
      repeat: times * 2 - 1,
      ease: 'Sine.InOut',
      onComplete: () => {
        this._back.setAngle(0);
        this._front.setAngle(0);
      },
    });
  }

  /** The three padlocks glint one after another; `onEach(i)` fires as each does (the HUD's star pulses with it). */
  glintAll(onEach: (i: number) => void): void {
    this._locks.forEach((lock, i) => {
      this._scene.time.delayedCall(i * CAGE_GLINT_GAP_MS, () => {
        if (!lock.active || this._open[i]) return;
        onEach(i);
        this._glint(i);
      });
    });
  }

  /** Padlock `i` is taken off for the big moment to break: its picture inside the cage is hidden and its place and size are returned (null if already open). */
  takePadlock(i: number): PadlockPicture | null {
    const lock = this._locks[i];
    if (this._open[i] || !lock) return null;
    this._open[i] = true;
    lock.setVisible(false);
    const at = this.lockPoint(i);
    return {
      key: this.keys.padlock,
      x: at.x,
      y: at.y,
      width: lock.displayWidth,
      height: lock.displayHeight,
    };
  }

  /** Every lock is gone: the cage shakes a little on each beat, waiting for the end. */
  beatShake(beatPhase: number): void {
    if (this._burst || this.locked > 0 || this._scene.tweens.isTweening(this._front)) return;
    const angle = Math.sin(beatPhase * Math.PI * 2 * 2) * BEAT_SHAKE_DEG;
    this._back.setAngle(angle);
    this._front.setAngle(angle);
  }

  /** The cage shatters: both layers are hidden and `spawn` is told what to break into pieces. */
  shatter(spawn: (info: CageShatterInfo) => void): void {
    if (this._burst) return;
    this._burst = true;
    this._scene.tweens.killTweensOf([this._back, this._front]);
    this._back.setVisible(false);
    this._front.setVisible(false);
    spawn({ layers: [this.keys.back, this.keys.front], box: this._box });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([
      this._back,
      this._front,
      ...this._backHalves,
      ...this._frontHalves,
      ...this._locks,
    ]);
    this._back.destroy();
    this._front.destroy();
    for (const key of Object.values(KEY)) {
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }

  private _glint(i: number): void {
    const lock = this.lockPoint(i);
    const glint = addBaked(this._scene, KEY.glint)
      .setPosition(lock.x + this._box.width * 0.02, lock.y - this._box.height * 0.05)
      .setDepth(SPARK_DEPTH)
      .setScale(0);
    this._scene.tweens.add({
      targets: glint,
      scale: BAKED_SCALE * 1.5,
      angle: 90,
      duration: CAGE_GLINT_MS / 2,
      yoyo: true,
      ease: EASE.standardOut,
      onComplete: () => glint.destroy(),
    });
    const target = this._locks[i];
    if (!target) return;
    this._scene.tweens.add({
      targets: target,
      scaleX: target.scaleX * 1.25,
      scaleY: target.scaleY * 1.25,
      duration: CAGE_GLINT_MS / 2,
      yoyo: true,
    });
  }
}
