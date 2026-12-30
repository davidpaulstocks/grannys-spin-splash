/** A place's landmark: one baked silhouette quad far back (and one more for a part that turns), placed on the far horizon on the side the row names. Scenery: no hit, no aim, never behind the middle of the view. */

import { CanvasTexture, SRGBColorSpace, type Mesh, type MeshBasicMaterial, type Scene } from 'three';

import type { Stage } from '../../../diorama/dioramaRules';
import { atSeen } from '../lifePlace';
import { sprite } from '../lifeSprite';
import { LANDMARK } from './env.data';
import { LANDMARKS, type Kit } from './landmark.data';
import { KITS1 } from './landmarkKits1';
import { KITS2 } from './landmarkKits2';
import { paintFor } from './landmarkPaint';
import { SPINS } from './landmarkSpin';
import { landmarkSpot } from './envRules';
import { StageSplit } from './StageSplit';

const KITS = { ...KITS1, ...KITS2 };

function bake(w: number, h: number, tint: string, draw: (p: ReturnType<typeof paintFor>) => void): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  draw(paintFor(g, w, h, tint));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export class Landmark {
  private readonly _body: Mesh;
  private readonly _spin: Mesh | null;
  private readonly _kit: Kit;
  private _angle = 0;
  private readonly _split: StageSplit;
  private readonly _z: number;

  constructor(
    private readonly _scene: Scene,
    place: string,
  ) {
    this._split = new StageSplit(_scene);
    const row = LANDMARKS[place];
    if (!row) throw new Error(`no landmark for ${place}`);
    this._kit = row.kit;
    this._z = row.z ?? LANDMARK.z;
    const { w, h, spin } = LANDMARK.px;
    this._body = sprite(_scene, bake(w, h, row.tint, KITS[row.kit] ?? (() => undefined)), this._z, LANDMARK.order, LANDMARK.alpha);
    const sp = SPINS[row.kit];
    this._spin = sp
      ? sprite(_scene, bake(spin, spin, row.tint, sp.draw), this._z, LANDMARK.spinOrder, LANDMARK.alpha)
      : null;
    // The landmark carries its own tint; the haze's colour that `sprite` mixes in would turn it pale.
    for (const m of [this._body, this._spin]) (m?.material as MeshBasicMaterial | undefined)?.color.set(0xffffff);
    this._row = row;
  }

  private readonly _row: { readonly nx: number; readonly w: number; readonly nxTall?: number };

  /** Once a frame: sets the quad on the horizon for this view and turns the spinning part. */
  step(s: Stage, dt: number): void {
    this._split.update(s, this._z);
    const spot = atSeen(s, 0, 0, this._z);
    const at = landmarkSpot(s, s.tall ? (this._row.nxTall ?? this._row.nx) : this._row.nx, this._row.w, spot.k, this._z);
    this._body.position.set(at.x, at.y, at.z);
    this._body.scale.set(at.w, at.h, 1);
    const sp = SPINS[this._kit];
    if (!this._spin || !sp) return;
    this._angle += dt * sp.rps * Math.PI * 2;
    const sw = at.w * sp.size;
    this._spin.position.set(at.x + (sp.x - 0.5) * at.w, at.y + (0.5 - sp.y) * at.h, at.z + 1);
    this._spin.scale.set(sw, sw, 1);
    this._spin.rotation.z = -this._angle;
  }

  /** For the debug hook. */
  get info(): { behind: number; all: number } {
    return this._split.info;
  }

  destroy(): void {
    this._split.destroy();
    for (const m of [this._body, this._spin]) {
      if (!m) continue;
      this._scene.remove(m);
      (m.material as MeshBasicMaterial).map?.dispose();
      (m.material as MeshBasicMaterial).dispose();
    }
  }
}
