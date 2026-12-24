/**
 * What the `pay` arm's payloads do, for `LauncherFx` (one hook a step): it watches the fire's bolts
 * each frame (a mega gets its marker as it leaves, a shot set off from a trebuchet's cup is re-timed
 * from there, a slow engine's bolt splashes where it ended), and where a bolt lands a cluster bursts
 * into bomblets, a roller starts to roll (or stops and splashes) and a mega thumps and sends its
 * aftershock. Built only with the arm on.
 */

import type Phaser from 'phaser';

import type { Bolt, Hittable } from '../../controls/fire.types';
import { takeCluster } from './cluster';
import { ClusterFx, type SplashAt } from './ClusterFx';
import { MegaFx } from './MegaFx';
import { resizeRoll } from './roller';
import { RollerFx } from './RollerFx';

export class PayloadFx {
  private readonly _cluster: ClusterFx;
  private readonly _roller: RollerFx;
  private readonly _mega: MegaFx;
  /** Bolts seen waiting in a cup (a two-part rig's held shot): re-timed once they are set off. */
  private readonly _waiting = new Set<Bolt>();

  constructor(
    scene: Phaser.Scene,
    private readonly _splash: SplashAt,
    private readonly _bolts: readonly Bolt[],
    private readonly _tint: (tier: number) => number,
  ) {
    this._cluster = new ClusterFx(scene, _splash);
    this._roller = new RollerFx(scene, _splash);
    this._mega = new MegaFx(scene, _splash);
  }

  /**
   * Bolt `b` landed at (x, y), after its own splash: a cluster bursts (once), a mega thumps, a roller
   * rolls on. True when the bolt lives on (a roller at its touchdown or bowling mid-roll).
   */
  impact(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): boolean {
    const load = takeCluster(b);
    if (load) this._cluster.burst(b, x, y, things, tint, load);
    this._mega.landed(b, x, y, tint);
    return this._roller.landed(b, x, y, things, tint);
  }

  /** One frame of every payload, after the bolts have flown it. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const b of this._bolts) this._watch(b, things);
    this._cluster.update(dt, things);
    this._roller.update(dt);
    this._mega.update(dt, things);
  }

  /** What one bolt needs this frame: its end splash once it has ended, its marker or timing in flight. */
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
    if (fromCup) resizeRoll(b);
    this._mega.watch(b, this._tint(b.tier), fromCup);
  }

  clear(): void {
    // Bolts put away by a clear did not land: no end splash for them.
    for (const b of this._bolts) b.landSplash = 0;
    this._waiting.clear();
    this._cluster.clear();
    this._roller.clear();
    this._mega.clear();
  }

  destroy(): void {
    this._cluster.destroy();
    this._roller.destroy();
    this._mega.destroy();
  }
}
