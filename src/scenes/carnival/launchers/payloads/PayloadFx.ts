/**
 * What the `pay` arm's payloads do where they land, for `LauncherFx` (one hook a step): a cluster
 * bursts into bomblets, a roller starts to roll (or stops and splashes), a mega thumps and sends its
 * aftershock, and a mega's marker follows it from the muzzle. Built only with the arm on.
 */

import type Phaser from 'phaser';

import type { Bolt, Hittable } from '../../controls/fire.types';
import { takeCluster } from './cluster';
import { ClusterFx, type SplashAt } from './ClusterFx';
import { MegaFx } from './MegaFx';
import { RollerFx } from './RollerFx';

export class PayloadFx {
  private readonly _cluster: ClusterFx;
  private readonly _roller: RollerFx;
  private readonly _mega: MegaFx;

  constructor(scene: Phaser.Scene, splash: SplashAt) {
    this._cluster = new ClusterFx(scene, splash);
    this._roller = new RollerFx(scene, splash);
    this._mega = new MegaFx(scene, splash);
  }

  /** Bolt `b` has just left the muzzle (a mega's marker goes down where it will land, in `tint`). */
  launched(b: Bolt, tint: number): void {
    this._mega.launched(b, tint);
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

  /** One frame of every payload's effects. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    this._cluster.update(dt, things);
    this._roller.update(dt);
    this._mega.update(dt, things);
  }

  clear(): void {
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
