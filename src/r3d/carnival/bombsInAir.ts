/** Follows the Carnival's own bolts through space: one 3D bomb a flying bolt, from the pouch to its landing. */

import { ONE_FX } from '../../scenes/carnival/onebomb/onebomb.data';
import { oneBombNow, oneOr } from '../../scenes/carnival/onebomb/onebombRules';
import type { Bolt } from '../../scenes/carnival/controls/fire.types';
import { shownBomb } from '../../scenes/carnival/hitfeel/throw/shownBomb';
import { bombFeelOn } from '../../scenes/carnival/hitfeel/throw/throwRules';
import { drawRadius } from '../../scenes/carnival/projlook/lookRules';
import { feelTier } from '../../systems/feelTier';
import type { Bomb3d } from '../bomb/Bomb3d';
import { bombAt, legOf } from '../bomb/bombPath';
import { sub } from '../launcher/vec';
import { toSpace, type P3 } from '../project';
import type { ProjectileBatch } from '../projectiles/ProjectileBatch';
import { DROPS } from '../r3d.data';
import { depthFire } from '../../scenes/carnival/depthfire/DepthFire';

interface Flight {
  readonly id: number;
  from: P3;
  leg: { dist: number; last: number };
  at: P3;
}

export class BombsInAir {
  private readonly _flights = new Map<Bolt, Flight>();

  /** A fast shot is drawn longer, but at the least feel. */
  private readonly _smear = bombFeelOn() && feelTier() !== 'min';
  private _last = 0;
  /** What the launcher in play throws (null: round balloons), and the colour laid on it (none: its own). */
  shots: ProjectileBatch | null = null;
  tint: number | undefined;

  constructor(private readonly _bombs: Bomb3d) {}

  /** One frame: draws every bolt in the air. `pouch` is where one leaves from; true while any flies. */
  draw(bolts: readonly Bolt[], pouch: P3, tint: number, d: number): boolean {
    for (const b of bolts) {
      const f = this._flights.get(b);
      if (!b.alive || b.held) {
        if (f) this._land(b, f.id, tint, d);
        continue;
      }
      this._fly(b, f ?? this._leave(b, pouch, tint), tint, d);
    }
    return this._flights.size > 0;
  }

  private _leave(b: Bolt, pouch: P3, tint: number): Flight {
    // A step or two may have been flown already: the whole way is what is left plus that.
    const f = {
      id: ++this._last,
      from: pouch,
      leg: { dist: Math.max(1, b.left), last: b.left },
      at: pouch,
    };
    this._flights.set(b, f);
    if (!oneBombNow()) this._bombs.burst(pouch, DROPS.atMuzzle, tint);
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
    const r = shownBomb(drawRadius(b.size) * (depthFire.live?.scale(b) ?? 1));
    const dir = sub(at, f.at);
    if (this.shots)
      this.shots.shot({ id: f.id, at, r, dir, stretch, tint: this.tint, smear: this._smear });
    else this._bombs.ball(at, r, dir, stretch, tint, d);
    f.at = at;
  }

  private _land(b: Bolt, id: number, tint: number, d: number): void {
    this._flights.delete(b);
    // The game's own burst, stain and sound happen here; the 3D adds a few drops thrown at the eye.
    const at = toSpace({ x: b.x, y: b.y }, 0, d);
    if (this.shots) this.shots.land(id, at, drawRadius(b.size));
    else this._bombs.burst(at, oneOr<number>(DROPS.atLanding, ONE_FX.landing3d), tint);
  }

  clear(): void {
    this._flights.clear();
  }
}
