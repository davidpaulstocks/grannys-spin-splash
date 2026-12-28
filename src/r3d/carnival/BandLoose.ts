/** Remembers the last release of the running game: when the shot left, and where the 3D band was let go. */

import { FEEL } from '../../scenes/carnival/rig/slingFeelRules';
import type { Loosed } from '../launcher/launcherPose';
import type { P3 } from '../project';
import { BAND } from '../r3d.data';
import type { RigInside } from './sceneProbe';

/** A release with no pull flings the pouch from here. */
const TAP_FROM: P3 = { x: 0, y: BAND.rest.y - BAND.tapBack, z: BAND.rest.z + BAND.tapBack };

export class BandLoose {
  /** Where the pouch was last drawn to, in the launcher's own space. */
  drawnFrom: P3 = BAND.rest;
  private _at = -1e9;
  private _from: P3 = BAND.rest;
  private _shotAt = -1e9;

  /** This frame's release under way, if the pouch is not in hand (`free`). */
  step(r: RigInside, free: boolean, now: number): Loosed | null {
    if (r._shotAt !== this._shotAt) {
      // A shot has just left: from a pull the band flies from where it was held, from a click from a short way back.
      if (this._shotAt > -1e9 || r._shotAt > 0) {
        this._at = r._shotAt;
        this._from = r._snapAt === r._shotAt ? this.drawnFrom : TAP_FROM;
      }
      this._shotAt = r._shotAt;
    }
    const since = now - this._at;
    return free && since >= 0 && since < FEEL.snapMs ? { ms: since, from: this._from } : null;
  }

  /** The band is still shivering. */
  lively(now: number): boolean {
    return now - this._at < FEEL.snapMs;
  }
}
