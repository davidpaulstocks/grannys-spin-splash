/** The still scenery painted onto a picture of its own, a few times a second and whenever the camera moves, and laid behind the bodies as one plain copy: its many see-through flats and its heavy shader are no longer paid for in every frame. */

import {
  Color,
  BufferGeometry,
  Float32BufferAttribute,
  LinearFilter,
  Mesh,
  NoBlending,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderTarget,
  type PerspectiveCamera,
} from 'three';

import { COLOUR } from '../../utils/colour';
import { tierNow } from '../quality/tierNow';
import { PLATE_PROBE, PLATE_SCALE } from './lean.data';
import { moved, plateDue, plateSize } from './leanRules';
import type { SharedGl } from './SharedGl';

const FULL =
  'varying vec2 vUv;\nvoid main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COPY =
  'precision mediump float;\nuniform sampler2D uPlate;\nvarying vec2 vUv;\nvoid main() { gl_FragColor = vec4(texture2D(uPlate, vUv).rgb, 1.0); }';
/** The game's own two dark sheets (a tense moment, the screen's corners) as one: the corners' curve is the drawn picture's (`carnivalArt.ts`), stretched as `DramaRig` stretches it. */
const SHEETS = `uniform vec2 uDark;
uniform vec3 uInk;
uniform vec3 uAll;
varying vec2 vUv;
void main() {
  float k = clamp((length((vUv - 0.5) * vec2(1.25, 0.909)) - 0.45) / 0.55, 0.0, 1.0);
  float p = 1.0 - 0.9 * pow(k, 2.2);
  float edge = uDark.y * (1.0 - p * p);
  gl_FragColor = vec4(uAll * uDark.x * (1.0 - edge) + uInk * edge, 1.0 - (1.0 - uDark.x) * (1.0 - edge));
}`;

/** One triangle over the whole view. */
function sheet(material: ShaderMaterial, order: number): Mesh {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new Mesh(g, material);
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
}

interface Look {
  readonly plane: readonly number[];
  readonly depth: readonly number[];
}

export class Plate {
  /** What is painted on it: put the still scenery here. */
  readonly scene = new Scene();
  /** The copy, first of all in the live world. */
  readonly copy: Mesh;
  /** How dark the game's two sheets are: the whole view's, the corners'. */
  private readonly _dark = { x: 0, y: 0 };
  /** The whole view's sheet has a colour of its own (Ink times this). */
  private readonly _shade = inkRgb();
  private readonly _target = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  private readonly _sheets: Mesh;
  private readonly _p = new Vector3();
  private readonly _sky = new Color();
  private readonly _raw = new Color();
  private _seen: Look = { plane: [], depth: [] };
  private _at = -1;
  private _frames = 0;
  /** Paintings so far (read by the dev checks). */
  painted = 0;

  constructor(private readonly _gl: SharedGl) {
    this._target.texture.minFilter = this._target.texture.magFilter = LinearFilter;
    const flat = { depthTest: false, depthWrite: false };
    this.copy = sheet(
      new ShaderMaterial({
        vertexShader: FULL,
        fragmentShader: COPY,
        uniforms: { uPlate: { value: this._target.texture } },
        blending: NoBlending,
        ...flat,
      }),
      -100,
    );
    this._sheets = sheet(
      new ShaderMaterial({
        vertexShader: FULL,
        fragmentShader: SHEETS,
        uniforms: {
          uDark: { value: this._dark },
          uInk: { value: inkRgb() },
          uAll: { value: this._shade },
        },
        transparent: true,
        premultipliedAlpha: true,
        ...flat,
      }),
      100,
    );
    this.scene.add(this._sheets);
  }

  /** The game's sheets as they are now; `tint` is the first one's. */
  darken(all: number, tint: number, corners: number): void {
    this._dark.x = all;
    this._dark.y = corners;
    inkRgb(tint, this._shade);
  }

  /** Something on it changed: painted again next time. */
  stale(): void {
    this._at = -1;
  }

  /** Paints it again if it is time; what that took. */
  step(
    camera: PerspectiveCamera,
    eye: number,
    nowMs: number,
  ): { calls: number; triangles: number } | null {
    const [w, h] = plateSize(this._gl.width, this._gl.height, PLATE_SCALE[tierNow()]);
    if (w !== this._target.width || h !== this._target.height) {
      this._target.setSize(w, h);
      this.stale();
    }
    camera.updateMatrixWorld();
    const seen = this._look(camera, eye);
    const was = this._seen;
    const slid = { plane: moved(seen.plane, was.plane), depth: moved(seen.depth, was.depth) };
    this._frames++;
    const since = this._at < 0 ? null : { ms: nowMs - this._at, frames: this._frames };
    if (!plateDue(since, slid)) return null;
    this._at = nowMs;
    this._frames = 0;
    this._seen = seen;
    this.painted++;
    this._sheets.visible = this._dark.x + this._dark.y > 0;
    const { gl } = this._gl;
    // Off the screen three.js lays its bare sky in light's own numbers; the stage's paint is in the screen's.
    gl.getClearColor(this._sky);
    gl.setClearColor(this._raw.copy(this._sky).convertLinearToSRGB(), 1);
    gl.setRenderTarget(this._target);
    gl.render(this.scene, camera);
    gl.setRenderTarget(null);
    gl.setClearColor(this._sky, 1);
    return { calls: gl.info.render.calls, triangles: gl.info.render.triangles };
  }

  /** Makes its shaders ahead of time. */
  async warm(camera: PerspectiveCamera): Promise<void> {
    const { gl } = this._gl;
    gl.setRenderTarget(this._target);
    const made = gl.compileAsync(this.scene, camera);
    gl.setRenderTarget(null);
    await made;
  }

  /** Where a few points before the camera are seen now: on the play plane, where the bodies stand, and nearer and farther than it. */
  private _look(camera: PerspectiveCamera, eye: number): Look {
    const at = (x: number, z: number): [number, number] => {
      this._p.set(x * eye, x * eye * 0.5, z * eye).project(camera);
      return [this._p.x, this._p.y];
    };
    const { x, near, far } = PLATE_PROBE;
    return { plane: [...at(x, 0), ...at(-x, 0)], depth: [...at(x, near), ...at(-x, far)] };
  }

  destroy(): void {
    for (const m of [this.copy, this._sheets]) {
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
    this._target.dispose();
  }
}

/** Ink, times a tint. */
function inkRgb(tint = 0xffffff, into = new Vector3()): Vector3 {
  const part = (at: number): number =>
    (((COLOUR.ink >> at) & 255) * ((tint >> at) & 255)) / (255 * 255);
  return into.set(part(16), part(8), part(0));
}
