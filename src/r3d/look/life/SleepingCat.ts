/** Marmalade, asleep on the lawn behind the play plane: she breathes, and a burst near her opens one eye for a moment. Scenery: no hit, no aim, no cost but one quad. */

import type { Mesh, MeshBasicMaterial, Scene } from 'three';

import { MID } from '../../project';
import { type Stage } from '../../diorama/dioramaRules';
import { CAT } from './lifeCat.data';
import { catAsleep, catOneEye } from './lifeCatArt';
import { sprite } from './lifeSprite';
import { onLawn, shownAt } from './lifePlace';

export class SleepingCat {
  private readonly _mesh: Mesh;
  private readonly _asleep = catAsleep();
  private readonly _open = catOneEye();
  private _eyeS = 0;

  constructor(private readonly _scene: Scene) {
    this._mesh = sprite(_scene, this._asleep, CAT.z, 4);
  }

  /** A burst at logic (x, y): near her, one eye opens. */
  scare(s: Stage, x: number, y: number): void {
    const spot = onLawn(s, CAT.nx, CAT.z);
    const seen = shownAt(s, spot.x, spot.y, CAT.z);
    if (Math.hypot(MID.x + seen.x - x, MID.y - seen.y - y) < CAT.wakeNear)
      this._eyeS = CAT.eyeOpenS;
  }

  step(s: Stage, dt: number, t: number): void {
    const spot = onLawn(s, CAT.nx, CAT.z);
    const sz = CAT.size / spot.k;
    const breath = 1 + CAT.breath * Math.sin((t / CAT.breathS) * Math.PI * 2);
    this._eyeS = Math.max(0, this._eyeS - dt);
    const mat = this._mesh.material as MeshBasicMaterial;
    const want = this._eyeS > 0 ? this._open : this._asleep;
    if (mat.map !== want) {
      mat.map = want;
      mat.needsUpdate = true;
    }
    this._mesh.position.set(spot.x, spot.y + sz * 0.5 * 0.625 * breath, spot.z);
    this._mesh.scale.set(sz, sz * 0.625 * breath, 1);
  }

  destroy(): void {
    this._scene.remove(this._mesh);
    (this._mesh.material as MeshBasicMaterial).dispose();
    this._asleep.dispose();
    this._open.dispose();
  }
}
