/**
 * The bandleader's cage in the Show: a back layer (floor and far bars), a front layer (near bars,
 * the ring on top, and three golden padlocks hanging on it) and, between them, the creature
 * (`ShowLeader` puts it there). Each layer is two halves of one picture, so the cage can burst:
 * the halves swing apart and fly. The padlocks are the show's three acts: they glint in turn as
 * the show opens, and each act won sends a spark from its star to the next padlock, which pops
 * open and falls away. Pictures come from `cageArt` (painted, or baked stand-ins).
 */

import Phaser from 'phaser';

import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { EASE } from '../../utils/tween';
import { CAGE_FX_KEY as KEY, bakeCageFx, cageKeys, type CageKeys } from './cageArt';
import {
  BEAT_SHAKE_DEG,
  CAGE_BURST_MS,
  CAGE_GLINT_GAP_MS,
  CAGE_GLINT_MS,
  CAGE_RATTLE_MS,
  PADLOCK_ASPECT,
  PADLOCK_FALL_MS,
  PADLOCK_FALL_PX,
  PADLOCK_HEIGHT_SHARE,
  RATTLE_DEG,
  SPARK_FLIGHT_MS,
  padlockSpot,
  sparkPoint,
  type Pt,
} from './cageRules';
import type { ShowFx } from './ShowFx';

const BACK_DEPTH = 19;
const FRONT_DEPTH = 21;
const SPARK_DEPTH = 210;
/** A burst's halves fly this far sideways and up, px, and spin this many degrees. */
const BURST = { sideways: 190, up: 130, fall: 160, spin: 110 } as const;
const POP_SCALE = 1.5;
const POP_MS = 120;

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

  /** The cage rattles: leans left and right a few times. */
  rattle(times = 3): void {
    this._scene.tweens.killTweensOf([this._back, this._front]);
    this._back.setAngle(0);
    this._front.setAngle(0);
    this._scene.tweens.add({
      targets: [this._back, this._front],
      angle: RATTLE_DEG,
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

  /** A spark flies from `from` (the star just earned) to padlock `i`, which pops open and falls away. */
  openPadlock(i: number, from: Pt, onOpen: () => void): void {
    if (this._open[i] || !this._locks[i]) return;
    this._open[i] = true;
    const to = this.lockPoint(i);
    const spark = this._scene.add
      .image(from.x, from.y, KEY.spark)
      .setScale(BAKED_SCALE)
      .setDepth(SPARK_DEPTH);
    const t = { v: 0 };
    this._scene.tweens.add({
      targets: t,
      v: 1,
      duration: SPARK_FLIGHT_MS,
      ease: EASE.standardOut,
      onUpdate: () => {
        const p = sparkPoint(from, to, t.v);
        spark.setPosition(p.x, p.y);
      },
      onComplete: () => {
        spark.destroy();
        this._fall(i);
        onOpen();
      },
    });
  }

  /** Every lock is gone: the cage shakes a little on each beat, waiting for the end. */
  beatShake(beatPhase: number): void {
    if (this._burst || this.locked > 0 || this._scene.tweens.isTweening(this._front)) return;
    const angle = Math.sin(beatPhase * Math.PI * 2 * 2) * BEAT_SHAKE_DEG;
    this._back.setAngle(angle);
    this._front.setAngle(angle);
  }

  /** The cage bursts: both layers split, the halves swing apart and fly off. `fx` makes the ring and notes. */
  burst(fx: ShowFx): void {
    if (this._burst) return;
    this._burst = true;
    this._scene.tweens.killTweensOf([this._back, this._front]);
    this._back.setAngle(0);
    this._front.setAngle(0);
    const centre = { x: this._box.x, y: this._box.footY - this._box.height / 2 };
    fx.burstAt(centre.x, centre.y, this._box.height * 0.45);
    for (const layer of [this._backHalves, this._frontHalves]) {
      layer.forEach((half, side) => {
        const dir = side === 0 ? -1 : 1;
        this._scene.tweens.add({
          targets: half,
          x: dir * BURST.sideways,
          angle: dir * BURST.spin,
          alpha: 0,
          duration: CAGE_BURST_MS,
          ease: EASE.standardOut,
        });
        this._scene.tweens.add({
          targets: half,
          y: { from: 0, to: -BURST.up },
          duration: CAGE_BURST_MS * 0.4,
          yoyo: true,
          ease: 'Sine.Out',
        });
        this._scene.tweens.add({
          targets: half,
          y: BURST.fall,
          duration: CAGE_BURST_MS * 0.6,
          delay: CAGE_BURST_MS * 0.4,
          ease: 'Quad.In',
        });
      });
    }
    this._scene.time.delayedCall(CAGE_BURST_MS, () => {
      this._back.setVisible(false);
      this._front.setVisible(false);
    });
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

  /** The padlock pops a little, then falls away spinning. */
  private _fall(i: number): void {
    const lock = this._locks[i];
    if (!lock) return;
    this._scene.tweens.killTweensOf(lock);
    const scale = { x: lock.scaleX, y: lock.scaleY };
    this._scene.tweens.add({
      targets: lock,
      scaleX: scale.x * POP_SCALE,
      scaleY: scale.y * POP_SCALE,
      duration: POP_MS,
      yoyo: true,
      onComplete: () => {
        this._scene.tweens.add({
          targets: lock,
          y: lock.y + PADLOCK_FALL_PX,
          angle: 300,
          alpha: 0,
          duration: PADLOCK_FALL_MS,
          ease: 'Quad.In',
          onComplete: () => lock.setVisible(false),
        });
      },
    });
    this.rattle(2);
  }
}
