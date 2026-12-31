/** The scene's hit feel: strikes a body (white, squashed, held), lays the one splat behind it, kicks the page, and keeps what waits for the blow to be seen. */

import Phaser from 'phaser';

import { feelTier } from '../../../systems/feelTier';
import { screenPunch } from '../../../systems/screenPunch';
import { actorSize } from '../../../r3d/diorama/dioramaRules';
import type { Bounds } from '../behaviours';
import type { CarnivalTarget } from '../CarnivalTarget';
import { nearness } from '../depth/depthRules';
import { shotPlace } from '../impact/hitFreezeRules';
import { HITFEEL, HIT_SPLAT, SPLAT_DROPS, type StrikeKind } from './hitfeel.data';
import { frameNow, hitfeelOn, noteFrame } from './hitState';
import { Exits, type ExitFx } from './exits/Exits';
import { FX_ART } from './fxArt.data';
import { loadFxLate } from './fxLoad';
import { Splats } from './Splats';
import { struck } from './strikeRules';

/** The burst of a bomb on a creature, waiting for its blow: its water's colour, and what it breaks into. */
export interface Burst {
  readonly id: number;
  readonly tint: number;
  /** The stain, the puddle and `drops` droplets. */
  spread(drops: number): void;
}

export interface Blow {
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
}

/** True where the feel is the least (a phone measured very slow). */
export const leastFeel = (): boolean => hitfeelOn() && feelTier() === 'min';

export class HitFeel {
  private readonly _splats: Splats;
  /** How the finished leave. */
  readonly exits: Exits;
  private _gone = false;
  private readonly _later: { at: number; run: () => void }[] = [];

  /** `burst` hands over the burst the bomb that has just landed left waiting, if any. */
  constructor(
    scene: Phaser.Scene,
    private readonly _burst: (id: number) => Burst | null,
    fx: () => ExitFx,
  ) {
    this._splats = new Splats(scene);
    this.exits = new Exits(scene, fx);
    // The next world's scene is this same object made again: what listened for the old one's hits must not hear its.
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    if (hitfeelOn()) loadFxLate(scene, [FX_ART.splat, FX_ART.splatCore, FX_ART.spark, FX_ART.mark]);
  }

  /** Runs `run` in `ms` (real time), on a frame. */
  after(ms: number, run: () => void): void {
    this._later.push({ at: performance.now() + ms, run });
  }

  /** A blow of `kind` has landed on `t` in a field of `bounds`: everything of the frame of contact. */
  strike(t: CarnivalTarget, kind: StrikeKind, blow: Blow, bounds: Bounds): void {
    if (!hitfeelOn()) return;
    const spec = HITFEEL.kinds[kind];
    const now = performance.now();
    t.struck = struck(spec, blow.dx, blow.dy, now, t.struck, frameNow());
    // A body knocked by another, or caught by a ripple, has its own white and hold; the page's kick is the bomb's.
    if (shotPlace() !== 'none') screenPunch(spec.punch, blow.dx, blow.dy, blow);
    if (t.isBoss) return;
    const b = this._burst(t.id);
    if (!b) return;
    const hold = Math.max(0, t.struck.until - now);
    const wide =
      t.size * actorSize(nearness(t.y, bounds)) * (kind === 'hit' ? HIT_SPLAT.hit : HIT_SPLAT.kill);
    const k = HIT_SPLAT.toward;
    const at = { x: t.x + (blow.x - t.x) * k, y: t.y + (blow.y - t.y) * k };
    this._splats.show(at.x, at.y, wide, b.tint, hold, now, frameNow());
    this.after(hold, () => b.spread(SPLAT_DROPS[feelTier()]));
  }

  /** One frame of `dt` real seconds. */
  update(dt: number): void {
    noteFrame(dt * 1000);
    const now = performance.now();
    this._splats.update(now);
    this.exits.update(dt);
    for (let i = 0; i < this._later.length; i++) {
      const l = this._later[i];
      if (!l || now < l.at) continue;
      this._later.splice(i--, 1);
      l.run();
    }
  }

  destroy(): void {
    if (this._gone) return;
    this._gone = true;
    this._later.length = 0;
    this._splats.destroy();
    this.exits.destroy();
  }
}
