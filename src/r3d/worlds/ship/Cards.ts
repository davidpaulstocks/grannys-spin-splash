/** Loose cards of the Pirate Ship's sheet, rewritten every frame and drawn as one: the sea and what is on it, the sail, whatever hangs. Drawn in the order they are put down, under every body. */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene, type Texture } from 'three';

import { BOXES, SHEET, type ShipProp } from './ship.data';

export type P3 = readonly [number, number, number];
/** Corners: upper left, upper right, lower right, lower left. */
export type Four = readonly [P3, P3, P3, P3];
type Rgb = readonly number[];
const WHITE: Rgb = [1, 1, 1];
/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: ShipProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}
/** A thing's width to its height. */
export const shapeOf = (id: ShipProp): number => BOXES[id][2] / BOXES[id][3];

export interface CardLook {
  readonly rgb?: Rgb;
  /** The colour at its lower edge, if another. */
  readonly low?: Rgb;
  readonly flip?: boolean;
  /** How much of it shows, at its upper and its lower edge. */
  readonly a?: number;
  readonly foot?: number;
  /** A part of the picture across: from, to (0 to 1). */
  readonly cut?: readonly [number, number];
  /** The same downward. */
  readonly down?: readonly [number, number];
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
    const m = new MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, side: 2 });
    // The still stage writes its colours as they are painted; so do these, or every card would come out paler than the deck.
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

  put(id: ShipProp, q: Four, look: CardLook = {}): void {
    if (this._n >= this._max) return;
    const o = this._n++ * 4;
    const [l, up, r, dn] = uvOf(id);
    const [c0, c1] = look.cut ?? [0, 1];
    const [t, b] = (look.down ?? [0, 1]).map((k) => up + (dn - up) * k) as [number, number];
    const at = (k: number): number => l + (r - l) * k;
    const [u0, u1] = look.flip ? [at(c1), at(c0)] : [at(c0), at(c1)];
    const top = look.rgb ?? WHITE;
    const low = look.low ?? top;
    const a = look.a ?? 1;
    const foot = look.foot ?? a;
    q.forEach((p, i) => {
      this._at.setXYZ(o + i, p[0], p[1], p[2]);
      this._uv.setXY(o + i, i === 0 || i === 3 ? u0 : u1, i < 2 ? t : b);
      const [cr = 1, cg = 1, cb = 1] = i < 2 ? top : low;
      this._rgba.setXYZW(o + i, cr, cg, cb, i < 2 ? a : foot);
    });
  }

  /** A card standing at (`x`, `y`), its foot's middle, turned `turn` about it. */
  stand(id: ShipProp, x: number, y: number, z: number, h: number, look: CardLook = {}, turn = 0): void {
    const w = (h * shapeOf(id)) / 2;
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
