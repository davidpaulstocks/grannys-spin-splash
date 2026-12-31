/** Loose cards of the Mountains' sheet, rewritten every frame and drawn as one: clouds, cabins on the wire, smoke, light on the stream, butterflies. Drawn over the still stage and under every body, in the order they are put down. */

import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  type Scene,
  type Texture,
} from 'three';

import type { MountainProp } from './mountains.data';
import { shapeOf, uvOf, type P3, type Quad } from './mtKit';

type Rgb = readonly number[];
const WHITE: Rgb = [1, 1, 1];

export interface CardLook {
  readonly rgb?: Rgb;
  readonly flip?: boolean;
  /** How much of it shows, at its upper and its lower edge. */
  readonly a?: number;
  readonly foot?: number;
  /** A part of the picture across: from, to (0 to 1). */
  readonly cut?: readonly [number, number];
  /** Its width, as a share of its own shape's. */
  readonly wide?: number;
}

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
    // One pass: three would otherwise draw every card that is wound the other way before the rest, whatever their order.
    const m = new MeshBasicMaterial({
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: 2,
      forceSinglePass: true,
    });
    // The still stage writes its colours as they are painted; so do these, or every card would come out paler than the meadow behind it.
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

  put(id: MountainProp, q: Quad, look: CardLook = {}): void {
    if (this._n >= this._max) return;
    const o = this._n++ * 4;
    const [l, t, r, b] = uvOf(id);
    const [c0, c1] = look.cut ?? [0, 1];
    const at = (k: number): number => l + (r - l) * k;
    const [u0, u1] = look.flip ? [at(c1), at(c0)] : [at(c0), at(c1)];
    const [cr = 1, cg = 1, cb = 1] = look.rgb ?? WHITE;
    const a = look.a ?? 1;
    const foot = look.foot ?? a;
    q.forEach((p, i) => {
      this._at.setXYZ(o + i, p[0], p[1], p[2]);
      this._uv.setXY(o + i, i === 0 || i === 3 ? u0 : u1, i < 2 ? t : b);
      this._rgba.setXYZW(o + i, cr, cg, cb, i < 2 ? a : foot);
    });
  }

  /** A card standing at (`x`, `y`), its foot's middle, turned `turn` about it. */
  stand(
    id: MountainProp,
    x: number,
    y: number,
    z: number,
    h: number,
    look: CardLook = {},
    turn = 0,
  ): void {
    const w = (h * shapeOf(id) * (look.wide ?? 1)) / 2;
    const c = Math.cos(turn);
    const n = Math.sin(turn);
    const p = (i: number, j: number): P3 => [x + i * c - j * n, y + i * n + j * c, z];
    this.put(id, [p(-w, h), p(w, h), p(w, 0), p(-w, 0)], look);
  }

  end(): void {
    this.mesh.geometry.setDrawRange(0, this._n * 6);
    for (const a of [this._at, this._uv, this._rgba]) a.needsUpdate = true;
  }

  /** The picture is the stage's own and stays. */
  destroy(): void {
    this._scene.remove(this.mesh);
    (this.mesh.material as MeshBasicMaterial).dispose();
    this.mesh.geometry.dispose();
  }
}
