/**
 * The bus on the painted map, seen from above: placed along the road by progress and turned to face
 * the way it goes, with a puff of exhaust now and then.
 * It lives in the map's own container, so it scrolls with the painting.
 */

import type Phaser from 'phaser';

import type { Point } from '../../map/mapRules';
import type { BusParts } from '../busParts';
import { BusPuffs } from './BusPuffs';
import { routeAngle, routePoint, type BusRoute } from './busMapRoute';

export class MapBus {
  readonly root: Phaser.GameObjects.Container;
  private readonly _puffs: BusPuffs;
  private _last: Point;
  private _moving = false;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _parts: BusParts,
    private readonly _route: BusRoute,
  ) {
    this.root = _parts.root;
    parent.add(this.root);
    this._puffs = new BusPuffs(scene, parent);
    this._last = _route.start;
    this.setProgress(0);
  }

  /** The bus's newest rider (the bandleader just freed), hidden until it hops aboard. */
  get newest(): Phaser.GameObjects.Image | null {
    return this._parts.newest;
  }

  /** Where the bus is on the map. */
  get position(): Point {
    return { x: this.root.x, y: this.root.y };
  }

  /** Puts the bus at progress `p` along the road; `dtMs` is the time since the last call (the wheels and the exhaust follow the distance). */
  setProgress(p: number, dtMs = 0): void {
    const at = routePoint(this._route, p);
    const moved = Math.hypot(at.x - this._last.x, at.y - this._last.y);
    this._last = at;
    const angle = routeAngle(this._route, p);
    // The picture's nose points up; the bus turns to face the way it goes.
    this.root.setPosition(at.x, at.y).setRotation(angle + Math.PI / 2);
    this._parts.spin(moved);
    this._moving = moved > 0.01;
    if (this._moving) {
      const out = this._parts.exhaust;
      this._puffs.emit(dtMs, at.x - Math.cos(angle) * out.y, at.y - Math.sin(angle) * out.y);
    }
  }

  /** Ages the exhaust (every frame). */
  update(dtMs: number): void {
    this._puffs.update(dtMs);
  }

  /** True while the last move changed the bus's place. */
  get moving(): boolean {
    return this._moving;
  }

  destroy(): void {
    this._puffs.destroy();
    this.root.destroy();
  }
}
