/**
 * The world's villain as the cold open draws him: the very picture, poses and size family the boss
 * fight at the end of the world uses (so "you again!" lands), with the caged singer under his arm,
 * and the shadow he leaves at the edge when he has gone.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { CAGE_PICTURES } from '../../show/cageArt';
import type { CageSpot } from '../cageLayout';
import { leaderKey, targetKey } from '../carnivalLoad';
import { targetDef } from '../targets.data';
import { CARRIED, POSE } from './coldOpen.data';
import type { VillainPose } from './coldOpenPose';
import type { OpenLook } from './coldOpenRules';

const DEPTH = 30;
/** The dark shape he leaves sits just over him, so nothing of the stage hides it. */
const SHADOW_DEPTH = 31;

export class VillainActor {
  readonly box: Phaser.GameObjects.Container;
  private readonly _body: Phaser.GameObjects.Image | null;
  private readonly _shadow: Phaser.GameObjects.Image | null;
  private readonly _carried: Phaser.GameObjects.Image[] = [];
  private readonly _looks: Readonly<Record<OpenLook, string>>;
  private readonly _h: number;
  private readonly _w: number;
  private _look: OpenLook = 'idle';
  private _flight: { x: number; y: number } | null = null;

  /** `bossDefId` is the target def the boss fight will use here. */
  constructor(
    private readonly _scene: Phaser.Scene,
    placeId: string,
    bossDefId: string,
    fieldHeight: number,
    private readonly _home: CageSpot,
  ) {
    this._h = Math.min(POSE.maxHeightPx, fieldHeight * POSE.heightShare);
    const def = targetDef(bossDefId);
    const has = (k: string | undefined): k is string => !!k && _scene.textures.exists(k);
    const idle = def.poses?.idle ?? targetKey(def.art);
    const pick = (...keys: (string | undefined)[]): string => keys.find(has) ?? idle;
    this._looks = {
      idle,
      menace: pick(def.poses?.laugh, def.poses?.windup),
      hurt: pick(def.poses?.hurt, def.hurt),
    };
    this._body = has(idle) ? _scene.add.image(0, 0, idle) : null;
    this._w = this._body ? (this._h * this._body.width) / this._body.height : this._h;
    this._body?.setDisplaySize(this._w, this._h);
    this.box = _scene.add.container(view.centreX, view.centreY).setDepth(DEPTH);
    if (this._body) this.box.add(this._body);
    this._addCarried(placeId, has);
    // His dark shape at the edge is his own threatening picture, darkened: still plainly him.
    this._shadow = has(idle)
      ? _scene.add
          .image(0, 0, this._looks.menace)
          .setDepth(SHADOW_DEPTH)
          .setTint(POSE.shadowTint)
          .setAlpha(0)
          .setVisible(false)
      : null;
    this._shadow?.setDisplaySize(this._w * POSE.shadowScale, this._h * POSE.shadowScale);
  }

  /** The singer in its cage, small, under his arm. */
  private _addCarried(placeId: string, has: (k: string) => boolean): void {
    const [back, front] = CAGE_PICTURES;
    const ch = this._home.h;
    const singer = leaderKey(placeId);
    const parts: { key: string; k: number }[] = [];
    if (back && has(back.key)) parts.push({ key: back.key, k: 1 });
    if (has(singer)) parts.push({ key: singer, k: 0.62 });
    if (front && has(front.key)) parts.push({ key: front.key, k: 1 });
    for (const p of parts) {
      const img = this._scene.add.image(CARRIED.x * this._w, CARRIED.y * this._h, p.key);
      img.setScale((ch * p.k) / img.height);
      if (p.key === singer) img.setOrigin(0.5, 0.9);
      this._carried.push(img);
      this.box.add(img);
    }
  }

  /** True when his picture was found (otherwise the world opens with the caging instead). */
  get ready(): boolean {
    return this._body !== null;
  }

  /** His height on screen at scale 1, px. */
  get height(): number {
    return this._h;
  }

  /** Puts him at `pose` (shares of the view), in the picture its look asks for. */
  place(pose: VillainPose): void {
    const x = view.left + view.width * pose.x;
    const y = view.top + view.height * pose.y + pose.bobPx;
    this.box
      .setPosition(x, y)
      .setRotation(pose.rot)
      .setScale(pose.scale)
      .setVisible(pose.alpha > 0);
    if (pose.look !== this._look && this._body) {
      this._look = pose.look;
      this._body.setTexture(this._looks[pose.look]).setDisplaySize(this._w, this._h);
    }
  }

  /**
   * The cage leaves his arm and travels to the corner cage's place (`k` 0 to 1 over the fling), where
   * the corner cage takes over and this one is put away.
   */
  carryAway(k: number): void {
    if (!this._flight) {
      const m = this.box.getWorldTransformMatrix();
      this._flight = m.transformPoint(CARRIED.x * this._w, CARRIED.y * this._h);
      for (const c of this._carried) {
        this.box.remove(c);
        c.setDepth(DEPTH + 2).setRotation(0);
      }
    }
    const e = k * k * (3 - 2 * k);
    const x = this._flight.x + (this._home.x - this._flight.x) * e;
    const y =
      this._flight.y + (this._home.y - this._flight.y) * e - Math.sin(Math.PI * e) * CARRIED.lift;
    for (const c of this._carried) c.setPosition(x, y).setVisible(k < 1);
  }

  /** Where the cage under his arm is on screen now (the close-up takes it from here). */
  carriedPoint(): { x: number; y: number } {
    return this.box
      .getWorldTransformMatrix()
      .transformPoint(CARRIED.x * this._w, CARRIED.y * this._h);
  }

  /** The cage under his arm is put away (the close-up draws it from the fling on). */
  hideCarried(): void {
    for (const c of this._carried) c.setVisible(false);
  }

  /** His dark shape leaning in over the edge he left by, at `alpha` (0 hides it); `ageMs` makes it sway a little, `out` (0 to 1) draws it back past the edge. */
  shadow(alpha: number, ageMs: number, out: number): void {
    if (!this._shadow) return;
    this._shadow
      .setVisible(alpha > 0)
      .setAlpha(alpha)
      .setPosition(
        view.left + view.width * (POSE.shadow.x + POSE.shadowSlide * out),
        view.top + view.height * POSE.shadow.y + Math.sin(ageMs / 260) * 6,
      )
      .setRotation(POSE.shadowLean + Math.sin(ageMs / 340) * 0.05);
  }

  destroy(): void {
    this.box.destroy();
    this._shadow?.destroy();
    for (const c of this._carried) c.destroy();
  }
}
