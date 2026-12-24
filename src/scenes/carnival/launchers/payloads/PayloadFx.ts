/**
 * What the `pay` arm's payloads do, for `LauncherFx` (one hook a step): it watches the fire's bolts
 * each frame (a mega gets its marker as it leaves, a shot set off from a trebuchet's cup is re-timed
 * from there, a slow engine's bolt splashes where it ended, a boomerang whirrs and a dart zips as it
 * leaves), and where a bolt lands a cluster bursts into bomblets, a roller starts to roll (or stops and
 * splashes), a mega thumps and sends its aftershock, a geyser burrows, a sticky blob sticks and a
 * boomerang home is caught. Built only with the arm on.
 */

import type Phaser from 'phaser';

import type { Bolt, Hittable } from '../../controls/fire.types';
import type { HitAt } from './areaHit';
import { BoomerangFx } from './BoomerangFx';
import { takeCluster } from './cluster';
import { ClusterFx, type SplashAt } from './ClusterFx';
import { GeyserFx } from './GeyserFx';
import { MegaFx } from './MegaFx';
import { Phase3Fx } from './Phase3Fx';
import { leaveCup } from './payloadBolt';
import { playPaySound } from './paySound';
import { resizeRoll } from './roller';
import { RollerFx } from './RollerFx';
import { StickyFx } from './StickyFx';

/** What the payloads ask of the scene: a hit on one thing, and a boomerang caught at (x, y). */
export interface PayloadHost {
  readonly hit: HitAt;
  readonly caught: (x: number, y: number) => void;
}

export class PayloadFx {
  private readonly _cluster: ClusterFx;
  private readonly _roller: RollerFx;
  private readonly _mega: MegaFx;
  private readonly _geyser: GeyserFx;
  private readonly _sticky: StickyFx;
  private readonly _boomerang: BoomerangFx;
  private readonly _p3: Phase3Fx;
  /** Bolts seen waiting in a cup (a two-part rig's held shot): re-timed once they are set off. */
  private readonly _waiting = new Set<Bolt>();
  /** The loops and darts already heard leaving (each is a fresh object every throw). */
  private readonly _heard = new WeakSet<object>();

  constructor(
    scene: Phaser.Scene,
    private readonly _splash: SplashAt,
    host: PayloadHost,
    private readonly _bolts: readonly Bolt[],
    private readonly _tint: (tier: number) => number,
  ) {
    this._cluster = new ClusterFx(scene, _splash);
    this._roller = new RollerFx(scene, _splash);
    this._mega = new MegaFx(scene, _splash);
    this._geyser = new GeyserFx(scene, _splash, host.hit);
    this._sticky = new StickyFx(scene, _splash, host.hit);
    this._boomerang = new BoomerangFx(scene, host.caught);
    this._p3 = new Phase3Fx(scene, _splash, host.hit);
  }

  /**
   * Bolt `b` met something or came to its end at (x, y), after its own splash: a cluster bursts (once),
   * a mega thumps, a geyser burrows, a sticky blob sticks, a boomerang home is caught, a roller rolls
   * on. True when the bolt lives on (a roller at its touchdown or bowling mid-roll).
   */
  impact(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): boolean {
    const load = takeCluster(b);
    if (load) this._cluster.burst(b, x, y, things, tint, load);
    this._mega.landed(b, x, y, tint);
    if (b.burrow) this._geyser.burrow(b, x, y, tint);
    if (b.stick) this._sticky.stick(b, x, y, things, tint);
    if (b.path && b.path.u >= 1) this._boomerang.home(b, x, y);
    this._p3.impact(b, x, y, things, tint);
    return this._roller.landed(b, x, y, things, tint);
  }

  /** One frame of every payload, after the bolts have flown it. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const b of this._bolts) this._watch(b, things);
    this._cluster.update(dt, things);
    this._roller.update(dt);
    this._mega.update(dt, things);
    this._geyser.update(dt, things);
    this._sticky.update(dt, things);
    this._boomerang.update(dt);
    this._p3.update(dt, this._bolts, things, this._tint(0));
  }

  /** What one bolt needs this frame: its end splash once it has ended, its marker, timing or sound in flight. */
  private _watch(b: Bolt, things: readonly Hittable[]): void {
    if (!b.alive) {
      this._waiting.delete(b);
      const r = b.landSplash ?? 0;
      if (r > 0) {
        b.landSplash = 0;
        this._splash(b, b.x, b.y, things, this._tint(b.tier), r, true);
      }
      return;
    }
    if (b.held) return void this._waiting.add(b);
    const fromCup = this._waiting.delete(b);
    if (fromCup) {
      resizeRoll(b);
      leaveCup(b);
    }
    this._mega.watch(b, this._tint(b.tier), fromCup);
    if (b.path && !this._heard.has(b.path)) {
      this._heard.add(b.path);
      this._boomerang.thrown(b.x);
    }
    if (b.seek && !this._heard.has(b.seek)) {
      this._heard.add(b.seek);
      playPaySound('dartZip', b.x);
    }
  }

  clear(): void {
    // Bolts put away by a clear did not land: no end splash for them.
    for (const b of this._bolts) b.landSplash = 0;
    this._waiting.clear();
    this._cluster.clear();
    this._roller.clear();
    this._mega.clear();
    this._geyser.clear();
    this._sticky.clear();
    this._boomerang.clear();
    this._p3.clear();
  }

  destroy(): void {
    this._cluster.destroy();
    this._roller.destroy();
    this._mega.destroy();
    this._geyser.destroy();
    this._sticky.destroy();
    this._boomerang.destroy();
    this._p3.destroy();
  }
}
