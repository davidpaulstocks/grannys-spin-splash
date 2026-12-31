/** Loose cards of the sea's sheet, rewritten every frame and drawn as one: the net of light on the sand, the wreck, the reef, the kelp and the fish. Drawn over the still stage and under every body, in the order they are put down. */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene, type Texture } from 'three';

import { BOXES, SHEET, WATER, type SeaProp } from './sea.data';

export type P3 = readonly [number, number, number];
/** Corners: upper left, upper right, lower right, lower left. */
export type Four = readonly [P3, P3, P3, P3];
type Rgb = readonly number[];
const WHITE: Rgb = [1, 1, 1];
/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: SeaProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}
/** A thing's width to its height. */
export const shapeOf = (id: SeaProp): number => BOXES[id][2] / BOXES[id][3];

export interface CardLook {
  readonly rgb?: Rgb;
  readonly flip?: boolean;
  /** How much of it shows, at its upper and its lower edge. */
  readonly a?: number;
  readonly foot?: number;
  /** A part of the picture across: from, to (0 to 1). */
  readonly cut?: readonly [number, number];
  /** A part of it down: from, to (0 the top, 1 the foot). */
  readonly rows?: readonly [number, number];
}

const WATER_GLSL = `{
  float far = clamp((vFar / uD - 1.0) / ${WATER.full.toFixed(2)}, 0.0, 1.0);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(${WATER.rgb.map((v) => v.toFixed(3)).join(', ')}), far * ${WATER.share.toFixed(2)});
}`;

export class Cards {
  private readonly _d = { value: 1 };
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
    // The still stage writes its colours as they are painted; so do these, or every card would come out paler than the sand it stands on.
    m.onBeforeCompile = (sh): void => {
      sh.uniforms['uD'] = this._d;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vFar;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvFar = -mvPosition.z;');
      // The water between: the farther behind the play plane, the bluer.
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFar;\nuniform float uD;')
        .replace('#include <colorspace_fragment>', WATER_GLSL);
    };
    this.mesh = new Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
    _scene.add(this.mesh);
  }

  /** From the start again, for an eye `d` px from the play plane. */
  begin(d: number): void {
    this._d.value = d;
    this._n = 0;
  }

  put(id: SeaProp, q: Four, look: CardLook = {}): void {
    if (this._n >= this._max) return;
    const o = this._n++ * 4;
    const [l, t, r, b] = uvOf(id);
    const [c0, c1] = look.cut ?? [0, 1];
    const at = (k: number): number => l + (r - l) * k;
    const [u0, u1] = look.flip ? [at(c1), at(c0)] : [at(c0), at(c1)];
    const [r0, r1] = look.rows ?? [0, 1];
    const [v0, v1] = [t + (b - t) * r0, t + (b - t) * r1];
    const [cr = 1, cg = 1, cb = 1] = look.rgb ?? WHITE;
    const a = look.a ?? 1;
    const foot = look.foot ?? a;
    q.forEach((p, i) => {
      this._at.setXYZ(o + i, p[0], p[1], p[2]);
      this._uv.setXY(o + i, i === 0 || i === 3 ? u0 : u1, i < 2 ? v0 : v1);
      this._rgba.setXYZW(o + i, cr, cg, cb, i < 2 ? a : foot);
    });
  }

  /** A card standing at (`x`, `y`), its foot's middle, turned `turn` about it. */
  stand(id: SeaProp, x: number, y: number, z: number, h: number, look: CardLook = {}, turn = 0): void {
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
