/** Which blaster stands in Granny's hands: its own 3D model where it has one, how she holds it, and what it throws. */

import type { Scene } from 'three';

import { LOW_POWER } from '../../config';
import type { LauncherId } from '../../scenes/carnival/launchers/launcher.types';
import type { Launcher3d } from '../launcher/Launcher3d';
import { hasModel, loadModelFor, type LauncherModel } from '../models/loadModel';
import { shotOf } from '../models/launcherShots.data';
import { projectileFor } from '../projectiles/projectileFor';
import type { BombsInAir } from './bombsInAir';

export class Wardrobe {
  private _worn = '';
  private _over = false;

  constructor(
    private readonly _scene: Scene,
    private readonly _launcher: Launcher3d,
    private readonly _air: BombsInAir,
  ) {}

  /** (Settles once its model is on, or has not come.) Puts the blaster in play in her hands (call it between pulls). The plain sling and the archetype's shot serve until its file is in, or if it never comes. */
  wear({ gunId, id }: { readonly gunId: string; readonly id: LauncherId }): Promise<void> {
    if (gunId === this._worn) return Promise.resolve();
    this._worn = gunId;
    this._throws(gunId, id, null);
    return loadModelFor(gunId).then((m) => {
      if (this._over || this._worn !== gunId) return;
      this._launcher.wear(
        m && {
          geometry: m.body,
          ink: m.ink,
          tip: m.ties?.right ?? null,
          seat: m.seat,
          parts: m.parts,
          hold: m.hold,
        },
      );
      if (m?.ammo) this._throws(gunId, id, m.ammo);
    });
  }

  /** The colour laid on its shots: none for a blaster with a model, whose shots wear their own. */
  tint(of: number): number | undefined {
    return hasModel(this._worn) ? undefined : of;
  }

  private _throws(gunId: string, id: LauncherId, shape: LauncherModel['ammo']): void {
    this._air.shots?.destroy();
    this._air.shots = projectileFor(id, shape ? { shape, ...shotOf(gunId) } : undefined).create(
      this._scene,
      LOW_POWER,
    );
  }

  /** No blaster still loading is put on any more. */
  stop(): void {
    this._over = true;
  }

  destroy(): void {
    this.stop();
    this._air.shots?.destroy();
  }
}
