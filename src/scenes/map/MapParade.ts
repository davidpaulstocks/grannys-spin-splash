/**
 * The rescued bandleaders walking behind Granny on the map: each trails the one in front along
 * Granny's own path (`Breadcrumbs`), about 45% of her height, with a little bob while she walks. At
 * most the six most recently rescued are drawn. A bandleader just freed hops out of its place and
 * takes the spot directly behind her.
 */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { widthAtHeight } from '../../utils/onDemandArt';
import { Breadcrumbs } from './breadcrumbs';
import type { Point } from './mapRules';
import {
  PARADE_FOLLOW_MS,
  PARADE_HOP_MS,
  PARADE_HOP_PX,
  PARADE_MAX,
  followDistance,
  followerHeight,
  paradeBob,
  paradeOrder,
} from './paradeRules';
import { WALKER_HEIGHT } from './MapWalker';

/** How long the parade's seeded tail is, px (enough for six followers). */
const SEED_LENGTH = followDistance(PARADE_MAX) + 20;

interface Follower {
  readonly id: string;
  readonly image: Phaser.GameObjects.Image;
  x: number;
  y: number;
  /** While it is hopping out of its place the trail does not move it. */
  hopping: boolean;
}

export class MapParade {
  private readonly _trail: Breadcrumbs;
  /** Newest first: index 0 stands directly behind Granny. */
  private readonly _followers: Follower[] = [];
  private readonly _height = followerHeight(WALKER_HEIGHT);

  /**
   * @param _below the object Granny is drawn as, so the parade is drawn under her
   * @param behind a unit vector pointing from Granny to behind her (down the tall map, left on the wide one)
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _parent: Phaser.GameObjects.Container,
    private readonly _below: Phaser.GameObjects.GameObject,
    start: Point,
    private readonly _behind: Point,
    rescued: readonly string[],
  ) {
    this._trail = new Breadcrumbs(start, _behind, SEED_LENGTH);
    paradeOrder(rescued).forEach((id, index) => {
      const spot = this._trail.pointBehind(start, followDistance(index));
      this._add(id, spot, false);
    });
  }

  /** The ids drawn, newest first. */
  get ids(): readonly string[] {
    return this._followers.map((f) => f.id);
  }

  /** Where the follower at `index` stands (for the dev tools and the screenshots). */
  at(index: number): Point | null {
    const f = this._followers[index];
    return f ? { x: f.x, y: f.y } : null;
  }

  /** One frame: Granny is at `feet`; `walking` while she moves. */
  update(feet: Point, dtMs: number, timeMs: number, walking: boolean): void {
    this._trail.push(feet);
    const ease = 1 - Math.exp(-dtMs / PARADE_FOLLOW_MS);
    this._followers.forEach((f, index) => {
      if (f.hopping) return;
      const spot = this._trail.pointBehind(feet, followDistance(index));
      f.x += (spot.x - f.x) * ease;
      f.y += (spot.y - f.y) * ease;
      f.image.setPosition(f.x, f.y - (walking ? paradeBob(timeMs, index) : 0));
    });
  }

  /** Granny was put somewhere else: the parade stands in a line behind her there. */
  place(feet: Point): void {
    this._trail.reset(feet, this._behind, SEED_LENGTH);
    this._followers.forEach((f, index) => {
      const spot = this._trail.pointBehind(feet, followDistance(index));
      f.x = spot.x;
      f.y = spot.y;
      f.image.setPosition(f.x, f.y);
    });
  }

  /**
   * A bandleader just rescued hops out of the place at `from` and takes the spot directly behind
   * Granny (`feet` is where she stands now); the others each step back one. `done` follows the landing.
   */
  hopOut(id: string, from: Point, feet: Point, done: () => void): void {
    const target = this._trail.pointBehind(feet, followDistance(0));
    const follower = this._add(id, from, true, true);
    if (!follower) {
      done();
      return;
    }
    // The oldest drops out of the parade if there are now more than are drawn.
    while (this._followers.length > PARADE_MAX) {
      const old = this._followers.pop();
      old?.image.destroy();
    }
    const hop = { v: 0 };
    this._scene.tweens.add({
      targets: hop,
      v: 1,
      duration: PARADE_HOP_MS,
      ease: 'Sine.InOut',
      onUpdate: () => {
        follower.x = from.x + (target.x - from.x) * hop.v;
        follower.y = from.y + (target.y - from.y) * hop.v;
        follower.image.setPosition(
          follower.x,
          follower.y - Math.sin(hop.v * Math.PI) * PARADE_HOP_PX,
        );
      },
      onComplete: () => {
        follower.hopping = false;
        done();
      },
    });
  }

  destroy(): void {
    for (const f of this._followers) f.image.destroy();
    this._followers.length = 0;
  }

  /** Adds a follower for `id` at `at`, at the front when `newest`. Null when its picture is not loaded. */
  private _add(id: string, at: Point, hopping: boolean, newest = false): Follower | null {
    const def = bandleaderFor(id);
    if (!def || !this._scene.textures.exists(def.spriteKey)) return null;
    const image = this._scene.add
      .image(at.x, at.y, def.spriteKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(widthAtHeight(this._scene, def.spriteKey, this._height), this._height);
    this._parent.add(image);
    this._parent.moveBelow(image, this._below);
    const follower: Follower = { id, image, x: at.x, y: at.y, hopping };
    if (newest) this._followers.unshift(follower);
    else this._followers.push(follower);
    return follower;
  }
}
