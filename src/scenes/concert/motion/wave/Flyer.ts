/** One musician thrown across the wall: a picture on a disc that follows its launch, with a short trail when it is quick. */

import Phaser from 'phaser';

import { addBaked } from '../../../../utils/bake';
import { FLYER_DRAW_PX, TRAIL_DOTS, TRAIL_DOTS_LOW_POWER } from './flyer.data';
import { FLYER_KEY } from './flyerArt';
import { pointAt, type Launch } from './flyerRules';
import type { FlyerTarget } from './FlyerPort';
import { FLYER_HIT_PX } from './flyer.data';

const DEPTH = 80;
const SPIN_RAD_S = 1.4;
const TRAIL_STEP_MS = 40;
const PICTURE_SHARE = 1.5;

export class Flyer {
  private readonly _body: Phaser.GameObjects.Container;
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _spin: number;
  /** True once it was hit or has left. */
  public done = false;
  public hit = false;

  /** @param startedAt the scene time it was thrown; @param pictureKey the instrument's picture, or null */
  constructor(
    _scene: Phaser.Scene,
    public readonly launch: Launch,
    pictureKey: string | null,
    public readonly startedAt: number,
    lowPower: boolean,
    public readonly seat: number,
  ) {
    const r = FLYER_DRAW_PX[launch.kind];
    const parts: Phaser.GameObjects.GameObject[] = [
      addBaked(_scene, launch.kind === 'dud' ? FLYER_KEY.dud : FLYER_KEY.disc),
    ];
    if (launch.kind !== 'dud' && pictureKey && _scene.textures.exists(pictureKey)) {
      const pic = _scene.add.image(0, 0, pictureKey);
      pic.setScale((r * PICTURE_SHARE) / Math.max(pic.width, pic.height));
      parts.push(pic);
    }
    this._body = _scene.add.container(0, 0, parts).setDepth(DEPTH);
    this._spin = launch.kind === 'faller' ? SPIN_RAD_S * (launch.vx >= 0 ? 1 : -1) : 0;
    const dots = launch.kind === 'whizzer' ? (lowPower ? TRAIL_DOTS_LOW_POWER : TRAIL_DOTS) : 0;
    for (let k = 0; k < dots; k++) {
      this._dots.push(
        addBaked(_scene, FLYER_KEY.dot)
          .setDepth(DEPTH - 1)
          .setAlpha(1 - (k + 1) / (dots + 1)),
      );
    }
    this.update(startedAt);
  }

  /** Milliseconds since it was thrown. */
  public age(now: number): number {
    return now - this.startedAt;
  }

  /** Where it is now. */
  public at(now: number): { x: number; y: number } {
    return pointAt(this.launch, this.age(now));
  }

  /** What the port needs. */
  public target(now: number): FlyerTarget {
    const p = this.at(now);
    return {
      x: p.x,
      y: p.y,
      hitRadius: FLYER_HIT_PX[this.launch.kind] * (this.launch.hitScale ?? 1),
      lead: (s) => pointAt(this.launch, this.age(now) + s * 1000),
    };
  }

  /** One frame: moves the picture (and its trail), and marks it done when its flight is over. */
  public update(now: number): void {
    const age = this.age(now);
    const p = pointAt(this.launch, age);
    this._body.setPosition(p.x, p.y).setRotation((this._spin * age) / 1000);
    this._dots.forEach((dot, k) => {
      const q = pointAt(this.launch, Math.max(0, age - (k + 1) * TRAIL_STEP_MS));
      dot.setPosition(q.x, q.y).setScale(0.8 - k * 0.1);
    });
    if (age >= this.launch.lifeMs) this.done = true;
  }

  /** Where it is drawn, and what to tween when it is hit. */
  public get view(): Phaser.GameObjects.Container {
    return this._body;
  }

  /** Takes it off the wall. */
  public destroy(): void {
    this._body.destroy();
    for (const d of this._dots) d.destroy();
    this._dots.length = 0;
  }
}
