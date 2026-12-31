/** The canvas under Phaser's: the still stage in one draw and the creatures' shadows in another. */

import { BufferAttribute, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import type { ShaderMaterial } from 'three';

import { stageLight } from '../light/lightRules';
import { placeStage } from '../worlds/placeStages';
import { airOn } from '../look/air/air.data';
import { AirLayer } from '../look/air/AirLayer';
import { gradeFor } from '../look/air/gradeRules';
import { paperFor } from '../theatre/paperRules';
import { ACTORS, DIORAMA_PLACE, STAGE_LAYER } from './diorama.data';
import { MOTION } from './props.data';
import type { Stage } from './dioramaRules';
import type { StageArt } from './stageArt';
import { stageMaterial } from './stageMaterial';
import { planNow, tiersOn } from '../quality/tierNow';
import { layerChanged } from '../recordStack';
import { Builder, blob, stageGeometry } from './stageMesh';
import { Plate } from '../lean/Plate';
import { sharedGl } from '../lean/SharedGl';
import { freeWorld } from '../lean/freeWorld';
import { letGo } from '../../look3d/letGo';

export class StageLayer {
  readonly camera = new PerspectiveCamera();
  readonly world = new Scene();
  private readonly _canvas = document.createElement('canvas');
  private readonly _gl: WebGLRenderer;
  private readonly _paint: ShaderMaterial;
  private readonly _still: Mesh;
  private readonly _drops: Mesh;
  private readonly _air: AirLayer | null;
  private _box = '';
  private _drop = 0;
  private _drawn = false;
  /** A lean device: the game's own canvas is drawn into, and the still stage is a plate. */
  private readonly _lean = sharedGl();
  private readonly _plate = this._lean && new Plate(this._lean);
  private readonly _lost = (): void => this.onLost();
  private _eye = 1;

  constructor(
    private readonly _under: HTMLCanvasElement,
    private readonly _art: StageArt,
    private _sharp: boolean,
    /** What to do when the context is lost (the scene that takes the layer up says). */
    public onLost: () => void,
    /** Bodies stand on the stage as well as flats: it needs a depth of its own. */
    solid = false,
    /** The place this stage is for. */
    private readonly _place: string = DIORAMA_PLACE,
  ) {
    const c = this._canvas.style;
    c.position = 'fixed';
    c.pointerEvents = 'none';
    c.zIndex = String(STAGE_LAYER.zIndex);
    this._gl =
      this._lean?.gl ??
      new WebGLRenderer({ canvas: this._canvas, alpha: false, antialias: _sharp, depth: solid });
    this._gl.setClearColor(0xbfe6f5, 1);
    (this._lean ? _under : this._canvas).addEventListener('webglcontextlost', this._lost);
    this._paint = stageMaterial(
      _art.atlas,
      _art.grass,
      _art.props,
      stageLight(_place),
      gradeFor(undefined, _place),
      _art.look ?? _art.props,
    );
    this._still = new Mesh(undefined, this._paint);
    const b = new Builder();
    for (let i = 0; i < ACTORS.max; i++) blob(b, [0, 0, 0], 0, 0, 0);
    this._drops = new Mesh(b.done(), this._paint);
    for (const m of [this._still, this._drops]) {
      m.frustumCulled = false;
      this.world.add(m);
    }
    this._plate?.scene.add(this._still);
    if (this._plate) this.world.add(this._plate.copy);
    this._drops.renderOrder = 1;
    this._air = airOn() ? new AirLayer(this.world, placeStage(_place)?.air) : null;
    if (!this._lean) document.body.appendChild(this._canvas);
  }

  /** Its graphics were lost while nobody was using it. */
  get lost(): boolean {
    return this._gl.getContext().isContextLost();
  }

  get sharp(): boolean {
    return this._sharp;
  }

  /** The stage's own renderer: the creatures' portraits are baked on it. */
  get renderer(): WebGLRenderer {
    return this._gl;
  }

  /** Stands the stage up for a view of this shape. */
  build(s: Stage): number {
    this._still.geometry.dispose();
    const own = placeStage(this._place);
    this._still.geometry = own
      ? own.geometry(s, this._sharp, this._art)
      : stageGeometry(s, this._art.flats, this._sharp);
    const u = this._paint.uniforms;
    // The wind's reach, and the field the specks and leaves wrap round (all as seen on the play plane).
    u.uAmp = { value: MOTION.windShare * s.height };
    const paper = paperFor(this._sharp, s.height);
    u.uRim = { value: paper.rim };
    u.uSway = { value: paper.sway };
    u.uBox = { value: [s.floorY, s.height * 0.9, (s.width / 2) * 1.1, s.d] };
    this._air?.build(s, this._sharp);
    this._eye = s.d;
    this._plate?.stale();
    return (this._still.geometry.getIndex()?.count ?? 0) / 3;
  }

  /** The canvas is sized and has drawn at least one frame. */
  get drawn(): boolean {
    return this._drawn && this._box !== '';
  }

  /** Shows or hides the canvas (hidden until the game's own picture is up: phone1). */
  show(on: boolean): void {
    const v = on ? 'visible' : 'hidden';
    const turned = v !== this._canvas.style.visibility;
    this._canvas.style.visibility = v;
    if (turned) this._tell();
    if (this._lean)
      this._lean.under = on ? { scene: this.world, camera: this.camera, failed: this._lost } : null;
  }

  /** The playtest recorder is told of a canvas of its own (every world has a new one). */
  private _tell(): void {
    if (!this._lean) layerChanged(this._canvas, STAGE_LAYER.zIndex, this._under);
  }

  /** The still stage is a plate that takes the game's dark sheets too, so nothing see-through covers the whole canvas. */
  get plated(): boolean {
    return !!this._plate;
  }

  /** How dark those are: the whole view's (and its tint), its corners'. */
  darken(all: number, tint: number, corners: number): void {
    this._plate?.darken(all, tint, corners);
  }

  /** Fewer pixels and fewer flats from here on (then `build` again); false when it already draws the few. */
  soften(): boolean {
    if (!this._sharp) return false;
    this._sharp = false;
    this._box = '';
    return true;
  }

  /** The tier changed: the pixels are counted again at the next fit. */
  rescale(): void {
    this._box = '';
  }

  /** Lays the canvas exactly under the game's. */
  fit(): void {
    const r = this._under.getBoundingClientRect();
    const box = `${r.left},${r.top},${r.width},${r.height}`;
    if (box === this._box || r.width <= 0 || r.height <= 0) return;
    this._box = box;
    if (this._lean) return;
    this._canvas.style.left = `${r.left}px`;
    this._canvas.style.top = `${r.top}px`;
    const cap = tiersOn()
      ? planNow().ratio
      : this._sharp
        ? STAGE_LAYER.pixelRatio
        : STAGE_LAYER.pixelRatioLow;
    this._gl.setPixelRatio(Math.min(cap, window.devicePixelRatio || 1));
    this._gl.setSize(r.width, r.height);
  }

  beginDrops(): void {
    this._drop = 0;
  }

  /** One creature's shadow on the lawn. */
  drop(x: number, y: number, halfW: number, halfD: number, dark: number): void {
    if (this._drop >= ACTORS.max || dark <= 0.01) return;
    const g = this._drops.geometry;
    const at = g.getAttribute('position') as BufferAttribute;
    const tint = g.getAttribute('tint') as BufferAttribute;
    const i = this._drop++ * 4;
    for (let c = 0; c < 4; c++) {
      at.setXYZ(i + c, x + (c === 0 || c === 3 ? -halfW : halfW), y, c < 2 ? -halfD : halfD);
      tint.setW(i + c, dark);
    }
  }

  endDrops(): void {
    const g = this._drops.geometry;
    g.setDrawRange(0, this._drop * 6);
    g.getAttribute('position').needsUpdate = true;
    g.getAttribute('tint').needsUpdate = true;
    this._drops.visible = this._drop > 0;
  }

  /** Makes the shaders of what is in the world now, before any of it is seen. */
  warm(): Promise<unknown> {
    return Promise.all([
      this._gl.compileAsync(this.world, this.camera),
      this._plate?.warm(this.camera),
    ]);
  }

  /** Draws the stage; `timeS` is the stage's own age, which the wind, the specks and the clouds run on. */
  render(timeS: number): { calls: number; triangles: number } {
    const t = this._paint.uniforms.uTime;
    if (t) t.value = timeS;
    this._air?.step(timeS);
    if (this._lean && this._plate) {
      const plate = this._plate.step(this.camera, this._eye, timeS * 1000);
      this._drawn = true;
      const { calls, triangles } = this._lean.tookUnder;
      return { calls: calls + (plate?.calls ?? 0), triangles: triangles + (plate?.triangles ?? 0) };
    }
    this._gl.render(this.world, this.camera);
    this._drawn = true;
    return { calls: this._gl.info.render.calls, triangles: this._gl.info.render.triangles };
  }

  destroy(): void {
    if (this._lean) {
      this._under.removeEventListener('webglcontextlost', this._lost);
      if (this._lean.under?.scene === this.world) this._lean.under = null;
      freeWorld(this.world);
      if (this._plate) freeWorld(this._plate.scene);
      this._plate?.destroy();
    }
    this._still.geometry.dispose();
    this._drops.geometry.dispose();
    this._air?.destroy();
    this._paint.dispose();
    if (!this._lean) letGo(this._gl, this._canvas, this._lost);
    this._gl.dispose();
    this._canvas.remove();
    this._tell();
  }
}
