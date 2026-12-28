/** Follows the Carnival's own bolts through space: one 3D bomb a flying bolt, from the pouch to its landing. */

import type { Bolt } from '../../scenes/carnival/controls/fire.types';
import { drawRadius } from '../../scenes/carnival/projlook/lookRules';
import type { Bomb3d } from '../bomb/Bomb3d';
import { bombAt, legOf } from '../bomb/bombPath';
import { sub } from '../launcher/vec';
import { toSpace, type P3 } from '../project';
import { DROPS } from '../r3d.data';

interface Flight {
  from: P3;
  leg: { dist: number; last: number };
  at: P3;
}

export class BombsInAir {
  private readonly _flights = new Map<Bolt, Flight>();

  constructor(private readonly _bombs: Bomb3d) {}

  /** One frame: draws every bolt in the air. `pouch` is where one leaves from; true while any flies. */
  draw(bolts: readonly Bolt[], pouch: P3, tint: number, d: number): boolean {
    for (const b of bolts) {
      const f = this._flights.get(b);
      if (!b.alive || b.held) {
        if (f) this._land(b, tint, d);
        continue;
      }
      this._fly(b, f ?? this._leave(b, pouch, tint), tint, d);
    }
    return this._flights.size > 0;
  }

  private _leave(b: Bolt, pouch: P3, tint: number): Flight {
    // A step or two may have been flown already: the whole way is what is left plus that.
    const f = { from: pouch, leg: { dist: Math.max(1, b.left), last: b.left }, at: pouch };
    this._flights.set(b, f);
    this._bombs.burst(pouch, DROPS.atMuzzle, tint);
    return f;
  }

  private _fly(b: Bolt, f: Flight, tint: number, d: number): void {
    const leg = legOf(f.leg, b.left);
    f.leg = leg;
    // A bounce starts from the play plane, not from the eye.
    if (leg.bounced) f.from = toSpace({ x: b.x, y: b.y }, 0, d);
    const shown = { x: b.img.x, y: b.img.y };
    const at = leg.bounced ? f.from : bombAt(leg.progress, f.from, shown, d);
    const along = b.img.scaleX / Math.max(1e-6, b.img.scaleY);
    const stretch = Math.min(1.7, Math.max(0.7, Math.pow(Math.abs(along), 2 / 3)));
    this._bombs.ball(at, drawRadius(b.size), sub(at, f.at), stretch, tint, d);
    f.at = at;
  }

  private _land(b: Bolt, tint: number, d: number): void {
    this._flights.delete(b);
    // The game's own burst, stain and sound happen here; the 3D adds a few drops thrown at the eye.
    this._bombs.burst(toSpace({ x: b.x, y: b.y }, 0, d), DROPS.atLanding, tint);
  }

  clear(): void {
    this._flights.clear();
  }
}
