/** Sir Blowdry as the cold open draws him: the dryer in a container with the caged frog under his arm and his crown, plus the bunnies tumbling from his coat. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { drylingPicture } from '../../../entities/dryling/dryling.data';
import { CAGE_PICTURES } from '../../show/cageArt';
import type { CageSpot } from '../cageLayout';
import { leaderKey } from '../carnivalLoad';
import { view } from '../../../utils/view';
import {
  BUNNIES,
  BUNNY_FALL_CAP,
  BUNNY_HEIGHT_SHARE,
  CARRIED,
  CROWN_AT,
  POSE,
} from './coldOpen.data';
import type { Pose } from './coldOpenRules';
import { asVisitorId, villainOf } from '../bosses/villains.data';

const DEPTH = 30;

export class BlowdryActor {
  readonly box: Phaser.GameObjects.Container;
  private readonly _body: Phaser.GameObjects.Image | null;
  private readonly _crown: Phaser.GameObjects.Image | null;
  private readonly _carried: Phaser.GameObjects.Image[] = [];
  private readonly _bunnies: Phaser.GameObjects.Image[] = [];
  private readonly _h: number;
  private readonly _w: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    placeId: string,
    fieldHeight: number,
    private readonly _home: CageSpot,
  ) {
    this._h = Math.min(POSE.maxHeightPx, fieldHeight * POSE.heightShare);
    // A place with its own villain (owner, 2026-12-22: no hairdryer) carries off the cage as that villain.
    const villain = villainOf(placeId);
    const key = villain
      ? SPRITE_KEYS.visitor(asVisitorId(villain.poses.idle))
      : drylingPicture('boss').key;
    const has = (k: string): boolean => _scene.textures.exists(k);
    this._body = has(key) ? _scene.add.image(0, 0, key) : null;
    this._w = this._body ? (this._h * this._body.width) / this._body.height : this._h;
    this._body?.setDisplaySize(this._w, this._h);
    this.box = _scene.add.container(view.centreX, view.centreY).setDepth(DEPTH);
    if (this._body) this.box.add(this._body);
    this._addCarried(placeId, has);
    const crownKey = SPRITE_KEYS.visitor('crown');
    this._crown = has(crownKey) && !villain ? _scene.add.image(0, 0, crownKey) : null;
    if (this._crown) {
      this._crown.setScale((this._h * 0.2) / this._crown.height);
      this._crown.setPosition(CROWN_AT.x * this._w, CROWN_AT.y * this._h);
      this.box.add(this._crown);
    }
    for (const b of villain ? [] : BUNNIES) {
      const bk = SPRITE_KEYS.visitor(b.id);
      if (!has(bk)) continue;
      const img = _scene.add.image(0, 0, bk).setDepth(DEPTH + 1);
      img.setScale((this._h * BUNNY_HEIGHT_SHARE) / img.height);
      this._bunnies.push(img);
    }
  }

  /** The frog in its cage, small, under his arm. */
  private _addCarried(placeId: string, has: (k: string) => boolean): void {
    const [back, front] = CAGE_PICTURES;
    const ch = this._home.h;
    const frog = leaderKey(placeId);
    const parts: { key: string; k: number }[] = [];
    if (back && has(back.key)) parts.push({ key: back.key, k: 1 });
    if (has(frog)) parts.push({ key: frog, k: 0.62 });
    if (front && has(front.key)) parts.push({ key: front.key, k: 1 });
    for (const p of parts) {
      const img = this._scene.add.image(CARRIED.x * this._w, CARRIED.y * this._h, p.key);
      img.setScale((ch * p.k) / img.height);
      if (p.key === frog) img.setOrigin(0.5, 0.9);
      this._carried.push(img);
      this.box.add(img);
    }
  }

  /** True when the picture was found (otherwise the open falls back to the usual one). */
  get ready(): boolean {
    return this._body !== null;
  }

  get height(): number {
    return this._h;
  }

  /** His crown's place in the world right now. */
  crownWorld(): { x: number; y: number } {
    const m = this.box.getWorldTransformMatrix();
    const p = m.transformPoint(CROWN_AT.x * this._w, CROWN_AT.y * this._h);
    return { x: p.x, y: p.y };
  }

  /** The crown comes off (it stays hidden; the trophy flies in its place). */
  hideCrown(): void {
    this._crown?.setVisible(false);
  }

  private _flight: { x: number; y: number } | null = null;

  /**
   * The cage under his arm is carried away: it leaves him and travels to the corner cage's place
   * (`k` 0 to 1 over the carry), where the corner cage takes over and this one is put away.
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

  /** Where each bunny is now (world px), for turning them into real targets. */
  bunnyPoints(): { id: string; x: number; y: number }[] {
    return this._bunnies.map((img, i) => ({ id: BUNNIES[i]?.id ?? 'bananas', x: img.x, y: img.y }));
  }

  freeBunnies(): void {
    for (const b of this._bunnies) b.setVisible(false);
  }

  /** Puts him and his bunnies at `pose` (shares of the view) at story time `storyMs`. */
  place(pose: Pose, storyMs: number): void {
    const x = view.left + view.width * pose.x;
    const y = view.top + view.height * pose.y;
    this.box.setPosition(x, y).setRotation(pose.rot).setScale(pose.scale);
    this._bunnies.forEach((img, i) => {
      const b = BUNNIES[i];
      if (!b) return;
      const fall = Math.min(BUNNY_FALL_CAP, (storyMs / 1000) * b.fall * 0.5);
      img.setPosition(x + b.dx * this._h, y + (b.dy + fall) * this._h);
      img.setAngle((storyMs / 1000) * b.spin * 60);
    });
  }

  destroy(): void {
    this.box.destroy();
    for (const b of this._bunnies) b.destroy();
    for (const c of this._carried) c.destroy();
  }
}
