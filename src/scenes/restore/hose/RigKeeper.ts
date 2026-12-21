/**
 * Keeps Granny's rig in view from the first frame (hose/, wave 3). The kit builds the painted rig
 * only if its picture has arrived; one that is late used to leave the ground empty and never come.
 * Here a stand-in shows until the picture is there, then the real `BarrelRig` is built into the
 * scene's slot and the stand-in goes.
 */

import { BarrelRig } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import type { Point, RestoreContext } from '../restore.types';
import { RigStandIn } from './RigStandIn';

export class RigKeeper {
  private _standIn: RigStandIn | null = null;

  constructor(private readonly _ctx: RestoreContext) {}

  /** One frame: builds the real rig when its picture is ready, and turns whichever rig is up toward `aim`. */
  update(aim: Point): void {
    const { rigSlot, scene, run } = this._ctx;
    if (!rigSlot.rig && !run.leaving) {
      const kind = rigKindFor(run.blaster.rarity);
      if (BarrelRig.ready(scene, kind, run.blaster.id)) {
        rigSlot.rig = new BarrelRig(scene, kind, run.blaster.id);
        this._standIn?.destroy();
        this._standIn = null;
      }
    }
    if (rigSlot.rig) {
      rigSlot.rig.update(aim.x, aim.y);
      return;
    }
    this._standIn ??= new RigStandIn(scene);
    this._standIn.update(aim.x, aim.y);
  }

  destroy(): void {
    this._standIn?.destroy();
    this._standIn = null;
  }
}
