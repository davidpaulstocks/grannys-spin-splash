/** Loose cards of the hall's small live things (flames, torches, the gate, a pair of eyes, swifts), rewritten every frame: all that share a blend are one draw. Drawn over the still stage and under every body, in the order they are put down. */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  type Scene,
  type Texture,
} from 'three';

import type { P3, Quad } from './castleKit';

/** Where each live thing is painted, [x, y, w, h] in px of `LIVE_PX`. */
export const LIVE_PX = 512;
export const LIVE = {
  gate: [2, 2, 250, 300],
  torch: [256, 2, 70, 150],
  flame: [330, 2, 80, 120],
  glow: [414, 2, 96, 96],
  peeper: [256, 156, 120, 70],
  swift: [256, 230, 100, 60],
  column: [400, 160, 104, 340],
  plain: [330, 130, 20, 20],
} as const;
export type LiveThing = keyof typeof LIVE;

export class Cards {
  readonly mesh: Mesh;
  private readonly _at: BufferAttribute;
  private readonly _uv: BufferAttribute;
  private readonly _rgba: BufferAttribute;
  private _n = 0;

  constructor(
    private readonly _scene: Scene,
    private readonly _max: number,
    map: Texture,
    order: number,
    adds: boolean,
  ) {
    const g = new BufferGeometry();
    this._at = new BufferAttribute(new Float32Array(_max * 12), 3);
    this._uv = new BufferAttribute(new Float32Array(_max * 8), 2);
    this._rgba = new BufferAttribute(new Float32Array(_max * 16), 4);
    const index: number[] = [];
    for (let o = 0; o < _max * 4; o += 4) index.push(o, o + 1, o + 2, o, o + 2, o + 3);
    g.setAttribute('position', this._at);
    g.setAttribute('uv', this._uv);
    g.setAttribute('color', this._rgba);
    g.setIndex(index);
    const m = new MeshBasicMaterial({
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: 2,
      blending: adds ? AdditiveBlending : NormalBlending,
    });
    // The still stage writes its colours as they are painted; so do these.
    m.onBeforeCompile = (sh): void => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <colorspace_fragment>', '');
    };
    this.mesh = new Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
    _scene.add(this.mesh);
  }

  begin(): void {
    this._n = 0;
  }

  /** A card on four corners (upper left, upper right, lower right, lower left); `from` leaves out that share of the picture's top. */
  put(id: LiveThing, q: Quad, rgb: readonly number[] = [1, 1, 1], a = 1, from = 0): void {
    if (this._n >= this._max) return;
    const o = this._n++ * 4;
    const [x, y, w, h] = LIVE[id];
    const [l, r] = [(x + 1) / LIVE_PX, (x + w - 1) / LIVE_PX];
    const [t, b] = [(y + 1 + (h - 2) * from) / LIVE_PX, (y + h - 1) / LIVE_PX];
    q.forEach((p, i) => {
      this._at.setXYZ(o + i, p[0], p[1], p[2]);
      this._uv.setXY(o + i, i === 0 || i === 3 ? l : r, i < 2 ? t : b);
      this._rgba.setXYZW(o + i, rgb[0] ?? 1, rgb[1] ?? 1, rgb[2] ?? 1, a);
    });
  }

  /** A card whose foot's middle is at (`x`, `y`), `w` by `h`, leaning `turn`. */
  stand(
    id: LiveThing,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    turn = 0,
    a = 1,
  ): void {
    const c = Math.cos(turn);
    const n = Math.sin(turn);
    const p = (i: number, j: number): P3 => [x + i * c - j * n, y + i * n + j * c, z];
    this.put(id, [p(-w / 2, h), p(w / 2, h), p(w / 2, 0), p(-w / 2, 0)], [1, 1, 1], a);
  }

  end(): void {
    this.mesh.geometry.setDrawRange(0, this._n * 6);
    for (const a of [this._at, this._uv, this._rgba]) a.needsUpdate = true;
  }

  destroy(): void {
    this._scene.remove(this.mesh);
    (this.mesh.material as MeshBasicMaterial).dispose();
    this.mesh.geometry.dispose();
  }
}
