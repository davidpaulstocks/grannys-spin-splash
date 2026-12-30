/**
 * Lets a landmark stand BEHIND the near scenery and IN FRONT of the far scenery. The stage is one mesh drawn in painter's order (no depth
 * test), so a sprite added to the scene would sit over everything. Here the mesh's triangles are split at the first thing standing nearer
 * than the landmark (the lawn's flat strips are skipped): the part before it is drawn by a second mesh that shares the same buffers
 * (no copy), the landmark goes between the two draws, and the stage's own mesh draws the rest. Costs one extra draw call; touches nothing else.
 */

import { BufferGeometry, Mesh, type BufferAttribute, type Scene } from 'three';

import type { Stage } from '../../../diorama/dioramaRules';
import { splitIndex } from './envRules';

export const BACK_ORDER = -3;

export class StageSplit {
  private _back: Mesh | null = null;
  private _still: Mesh | null = null;
  private _key = '';
  /** Where the split fell, for the debug hook: triangles behind the landmark and in all. */
  info = { behind: 0, all: 0 };

  constructor(private readonly _world: Scene) {}

  /** The stage's own mesh: the one with the most triangles that carries the stage's attributes. */
  private _find(): Mesh | null {
    let best: Mesh | null = null;
    let most = 0;
    for (const c of this._world.children) {
      if (!(c instanceof Mesh) || c === this._back) continue;
      const n = c.geometry.getIndex()?.count ?? 0;
      if (c.geometry.getAttribute('what') && n > most) {
        best = c;
        most = n;
      }
    }
    return best;
  }

  /** Once a frame: keeps the split right for the stage's current geometry. `zs` is the landmark's depth. */
  update(s: Stage, zs: number): void {
    const still = this._find();
    if (!still) return;
    const g = still.geometry;
    const index = g.getIndex();
    const key = `${g.uuid}:${s.floorY}:${zs}:${index?.count ?? 0}`;
    if (key === this._key && still === this._still) return;
    if (!index) return;
    const at = g.getAttribute('position') as BufferAttribute;
    const k = splitIndex(at.array as Float32Array, index.array as ArrayLike<number>, s.floorY, s.d, zs);
    this._release();
    const back = new BufferGeometry();
    for (const name of Object.keys(g.attributes)) back.setAttribute(name, g.getAttribute(name));
    back.setIndex(index);
    back.setDrawRange(0, k);
    this._back = new Mesh(back, still.material);
    this._back.frustumCulled = false;
    this._back.renderOrder = BACK_ORDER;
    this._world.add(this._back);
    g.setDrawRange(k, Infinity);
    this._still = still;
    this._key = key;
    this.info = { behind: k / 3, all: index.count / 3 };
  }

  private _release(): void {
    if (this._back) {
      this._world.remove(this._back);
      this._back.geometry.dispose();
      this._back = null;
    }
    this._still?.geometry.setDrawRange(0, Infinity);
  }

  destroy(): void {
    this._release();
    this._still = null;
    this._key = '';
  }
}
