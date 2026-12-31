/** Loose cards of the Haunted House's small live things (the night in the window, flames, the portraits' eyes, the clock's pendulum and its spook), rewritten every frame: all that share a blend are one draw. Drawn over the still stage and under every body, in the order they are put down. */

import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, NormalBlending, type Scene, type Texture } from 'three';

import type { P3, Quad } from './hauntedKit';

/** Where each live thing is painted, [x, y, w, h] in px of `LIVE_SHEET`. */
export const LIVE_SHEET = { w: 1024, h: 512 } as const;
export const LIVE = {
  night: [2, 2, 200, 320],
  frame: [206, 2, 200, 320],
  cloud: [410, 2, 224, 110],
  candle: [410, 116, 40, 90],
  flame: [454, 116, 60, 90],
  pupil: [518, 116, 40, 40],
  lid: [562, 116, 60, 50],
  glow: [410, 210, 110, 110],
  spook: [524, 210, 110, 112],
  fire: [640, 2, 200, 160],
  pendulum: [640, 166, 60, 156],
  pool: [844, 2, 176, 260],
  chandelier: [2, 326, 260, 184],
} as const;
export type LiveThing = keyof typeof LIVE;

type Crop = readonly [number, number, number, number];
const ALL: Crop = [0, 0, 1, 1];
const WHITE = [1, 1, 1];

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
      // One pass: a card seen from behind is still drawn in its turn, never over what stands in front.
      forceSinglePass: true,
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

  /** A card on four corners (upper left, upper right, lower right, lower left); `crop` the part of the picture it shows ([left, top, right, bottom], 0 to 1). */
  put(id: LiveThing, q: Quad, rgb: readonly number[] = WHITE, a = 1, crop: Crop = ALL): void {
    if (this._n >= this._max) return;
    const o = this._n++ * 4;
    const [x, y, w, h] = LIVE[id];
    const u = (k: number): number => (x + 1 + (w - 2) * k) / LIVE_SHEET.w;
    const v = (k: number): number => (y + 1 + (h - 2) * k) / LIVE_SHEET.h;
    const [l, t, r, b] = [u(crop[0]), v(crop[1]), u(crop[2]), v(crop[3])];
    q.forEach((p, i) => {
      this._at.setXYZ(o + i, p[0], p[1], p[2]);
      this._uv.setXY(o + i, i === 0 || i === 3 ? l : r, i < 2 ? t : b);
      this._rgba.setXYZW(o + i, rgb[0] ?? 1, rgb[1] ?? 1, rgb[2] ?? 1, a);
    });
  }

  /** A card whose foot's middle is at (`x`, `y`), `w` by `h`, leaning `turn`. */
  stand(id: LiveThing, x: number, y: number, z: number, w: number, h: number, turn = 0, a = 1, crop: Crop = ALL): void {
    const c = Math.cos(turn);
    const n = Math.sin(turn);
    const p = (i: number, j: number): P3 => [x + i * c - j * n, y + i * n + j * c, z];
    this.put(id, [p(-w / 2, h), p(w / 2, h), p(w / 2, 0), p(-w / 2, 0)], WHITE, a, crop);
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
