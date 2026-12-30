/** Things that drift across behind the play plane: balloons that rise and sway, birds that cross in a flap. A few quads; each waits a while after it leaves, then comes again. */

import type { Mesh, MeshBasicMaterial, Scene, Texture } from 'three';

import type { Stage } from '../../../diorama/dioramaRules';
import { atSeen } from '../lifePlace';
import { sprite } from '../lifeSprite';
import { DRIFT, type DriftRow } from './env.data';
import { balloon, bird } from './envArt';

const rand = Math.random;
const TAU = Math.PI * 2;
const between = (r: readonly [number, number]): number => r[0] + rand() * (r[1] - r[0]);

interface One {
  readonly mesh: Mesh;
  /** Seconds into the crossing (negative: waiting). */
  t: number;
  crossS: number;
  y: number;
  z: number;
  dir: number;
  phase: number;
  on: boolean;
}

export class Drifters {
  private readonly _row: DriftRow;
  private readonly _all: One[] = [];
  private readonly _tex: Texture[] = [];

  constructor(
    private readonly _scene: Scene,
    place: string,
    low: boolean,
  ) {
    const row = DRIFT[place];
    if (!row) throw new Error(`no drifters for ${place}`);
    this._row = row;
    const n = low ? 1 : row.n;
    for (let i = 0; i < n; i++) {
      const tex = (row.kind === 'balloon' ? balloon : bird)(row.colours[i % row.colours.length] ?? '#ffffff');
      this._tex.push(tex);
      const mesh = sprite(_scene, tex, row.z[0], 4);
      mesh.visible = false;
      this._all.push({ mesh, t: -(1 + i * 4 + rand() * between(row.gapS)), crossS: 30, y: 0.5, z: row.z[0], dir: 1, phase: rand() * TAU, on: false });
    }
  }

  /** Shown or not (a lower tier hides them and stops their steps). */
  show(on: boolean): void {
    if (!on) for (const o of this._all) o.mesh.visible = false;
  }

  /** Once a frame. */
  step(s: Stage, dt: number): void {
    const R = this._row;
    for (const o of this._all) {
      o.t += dt;
      if (o.t < 0) continue;
      if (!o.on) this._start(o);
      const f = o.t / o.crossS;
      if (f >= 1) {
        o.t = -between(R.gapS);
        o.on = false;
        o.mesh.visible = false;
        continue;
      }
      const balloons = R.kind === 'balloon';
      const nx = o.dir * (-1.15 + 2.3 * f);
      const ny = balloons ? o.y + f * 0.35 + Math.sin(o.t * 0.8 + o.phase) * 0.03 : o.y + Math.sin(o.t * 0.5 + o.phase) * 0.05;
      const at = atSeen(s, nx, ny, o.z);
      const w = R.size / at.k;
      o.mesh.position.set(at.x, at.y, at.z);
      if (balloons) o.mesh.scale.set(w * 0.8, w * 1.2, 1);
      else o.mesh.scale.set(o.dir * w * 1.4, w * 0.7 * (0.55 + 0.45 * Math.abs(Math.sin(o.t * 5.5 + o.phase))), 1);
      o.mesh.visible = true;
    }
  }

  private _start(o: One): void {
    const R = this._row;
    o.crossS = between(R.crossS);
    o.y = between(R.y);
    o.z = between(R.z);
    o.dir = rand() < 0.5 ? -1 : 1;
    o.on = true;
  }

  destroy(): void {
    for (const o of this._all) {
      this._scene.remove(o.mesh);
      (o.mesh.material as MeshBasicMaterial).dispose();
    }
    for (const t of this._tex) t.dispose();
  }
}
